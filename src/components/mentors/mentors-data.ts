// Mentor data backed by Lovable Cloud. Only real, reviewed survivors appear
// here — profiles whose badge was set to "survivor" after an application was
// approved. Never seed fake people into this list.
//
// Mentors don't need to be online: fighters leave a message and the mentor
// replies when they can. Mentors earn points for each fighter they help;
// points are awarded only after the team reviews the conversation quality.

import { supabase } from "@/integrations/supabase/client";
import { scanMentorMessage } from "@/lib/moderation.functions";

// Conversation tables are newer than the generated types; use an untyped handle.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;

export type Mentor = {
  id: string;
  alias: string;
  story: string | null;
  focus: string | null;
  peopleHelped: number;
  points: number;
};

export type MentorMessage = {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
};

export type MentorConversation = {
  id: string;
  fighterId: string;
  mentorId: string;
  lastMessageAt: string;
  reviewStatus: "unreviewed" | "reviewed";
  pointsAwarded: number;
};

export type MentorApplication = {
  id: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export async function getCurrentUserId(): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("You need to be signed in.");
  return user.id;
}

async function fetchStats(mentorId: string): Promise<{ peopleHelped: number; points: number }> {
  const { data } = await db.rpc("mentor_stats", { _mentor: mentorId });
  const row = Array.isArray(data) ? data[0] : data;
  return { peopleHelped: row?.people_helped ?? 0, points: row?.points ?? 0 };
}

// Verified survivors visible to every signed-in fighter, with their impact.
export async function fetchMentors(): Promise<Mentor[]> {
  const { data, error } = await supabase.from("profiles").select("id, display_name").eq("badge", "survivor");
  if (error) throw error;
  return Promise.all(
    (data ?? []).map(async (row) => ({
      id: row.id,
      alias: row.display_name ?? "Verified Survivor",
      story: null,
      focus: null,
      ...(await fetchStats(row.id)),
    })),
  );
}

export async function fetchMyStats() {
  return fetchStats(await getCurrentUserId());
}

export async function fetchMyBadge(): Promise<"fighter" | "survivor"> {
  const id = await getCurrentUserId();
  const { data } = await supabase.from("profiles").select("badge").eq("id", id).maybeSingle();
  return data?.badge === "survivor" ? "survivor" : "fighter";
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapConversation(row: any): MentorConversation {
  return {
    id: row.id as string,
    fighterId: row.fighter_id as string,
    mentorId: row.mentor_id as string,
    lastMessageAt: row.last_message_at as string,
    reviewStatus: row.review_status as MentorConversation["reviewStatus"],
    pointsAwarded: (row.points_awarded as number) ?? 0,
  };
}

// Find the fighter's thread with a mentor, or start one.
export async function openConversation(mentorId: string): Promise<MentorConversation> {
  const me = await getCurrentUserId();
  const existing = await db
    .from("mentor_conversations")
    .select("*")
    .eq("fighter_id", me)
    .eq("mentor_id", mentorId)
    .maybeSingle();
  if (existing.error) throw existing.error;
  if (existing.data) return mapConversation(existing.data);
  const created = await db
    .from("mentor_conversations")
    .insert({ fighter_id: me, mentor_id: mentorId })
    .select("*")
    .single();
  if (created.error) throw created.error;
  return mapConversation(created.data);
}

// Mentor inbox: every fighter who reached out to this mentor.
export async function fetchMentorInbox(): Promise<MentorConversation[]> {
  const me = await getCurrentUserId();
  const { data, error } = await db
    .from("mentor_conversations")
    .select("*")
    .eq("mentor_id", me)
    .order("last_message_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapConversation);
}

export async function fetchMessages(conversationId: string): Promise<MentorMessage[]> {
  const { data, error } = await db
    .from("mentor_messages")
    .select("id, sender_id, body, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []).map(// eslint-disable-next-line @typescript-eslint/no-explicit-any
    (m: any) => ({
    id: m.id,
    senderId: m.sender_id,
    text: m.body,
    createdAt: m.created_at,
  }));
}

export async function sendMessage(conversationId: string, text: string): Promise<void> {
  const me = await getCurrentUserId();
  const { data, error } = await db
    .from("mentor_messages")
    .insert({ conversation_id: conversationId, sender_id: me, body: text })
    .select("id")
    .single();
  if (error) throw error;
  // AI safety review runs in the background; only mentor replies are checked.
  if (data?.id) scanMentorMessage({ data: { messageId: data.id } }).catch(() => undefined);
}

// The current user's own mentor application, if they have one.
export async function fetchMyApplication(): Promise<MentorApplication | null> {
  const { data, error } = await supabase.from("mentor_applications").select("id, status, created_at").maybeSingle();
  if (error) throw error;
  return data ? { ...data, status: data.status as MentorApplication["status"] } : null;
}

// Submit an application to become a mentor. It stays invisible to fighters
// until a reviewer approves it.
export async function submitMentorApplication(story: string, focus: string): Promise<void> {
  const userId = await getCurrentUserId();
  const { error } = await supabase.from("mentor_applications").insert({ user_id: userId, story, focus });
  if (error) throw error;
}
