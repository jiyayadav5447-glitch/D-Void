// AI safety scan for mentor replies. Flags abusive, manipulative, or
// off-topic (unrelated / spam / solicitation) messages for institute review.
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Verdict = { flagged: boolean; category: string; severity: "low" | "medium" | "high"; reason: string };

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["flagged", "category", "severity", "reason"],
  properties: {
    flagged: { type: "boolean" },
    category: { type: "string", enum: ["none", "abusive", "harassment", "self-harm-risk", "off-topic", "solicitation", "other"] },
    severity: { type: "string", enum: ["low", "medium", "high"] },
    reason: { type: "string" },
  },
};

async function classify(text: string, apiKey: string): Promise<Verdict> {
  const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey, "X-Lovable-AIG-SDK": "fetch" },
    body: JSON.stringify({
      model: "openai/gpt-6-astra",
      stream: true,
      store: false,
      reasoning: { effort: "low" },
      instructions:
        "You review messages a volunteer mentor sent to a stressed student on a mental-health support app. Flag the message if it is abusive, insulting, harassing, sexual, shaming, encourages self-harm, asks for money/contacts/personal meetings, or is clearly unrelated to supporting the student (spam, ads). Normal encouragement, study advice, and personal stories are NOT flagged. Reason: one short sentence.",
      input: [{ role: "user", content: text }],
      text: { format: { type: "json_schema", name: "verdict", strict: true, schema: SCHEMA } },
    }),
  });
  if (!res.ok || !res.body) throw new Error(`AI review failed (${res.status})`);
  // Read the SSE stream and collect the final text.
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let out = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const lines = buf.split("\n");
    buf = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const evt = JSON.parse(payload);
        if (evt.type === "response.output_text.delta") out += evt.delta ?? "";
      } catch {
        /* ignore partial lines */
      }
    }
  }
  return JSON.parse(out) as Verdict;
}

export const scanMentorMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { messageId: string }) => d)
  .handler(async ({ data, context }) => {
    // RLS: caller can only read messages in their own conversations.
    const { data: msg } = await context.supabase
      .from("mentor_messages")
      .select("id, body, sender_id, conversation_id")
      .eq("id", data.messageId)
      .maybeSingle();
    if (!msg || msg.sender_id !== context.userId) return { flagged: false };
    const { data: conv } = await context.supabase
      .from("mentor_conversations")
      .select("mentor_id")
      .eq("id", msg.conversation_id)
      .maybeSingle();
    if (!conv || conv.mentor_id !== context.userId) return { flagged: false }; // only mentor replies are scanned

    const apiKey = process.env['LOVABLE_API_KEY'];
    if (!apiKey) return { flagged: false, error: "AI review is not configured" };
    try {
      const v = await classify(msg.body, apiKey);
      if (!v.flagged || v.category === "none") return { flagged: false };
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("message_flags").upsert(
        {
          message_id: msg.id,
          conversation_id: msg.conversation_id,
          mentor_id: context.userId,
          category: v.category,
          severity: v.severity,
          reason: v.reason,
        },
        { onConflict: "message_id" },
      );
      return { flagged: true };
    } catch (e) {
      console.error("moderation", e);
      return { flagged: false, error: "AI review unavailable" };
    }
  });
