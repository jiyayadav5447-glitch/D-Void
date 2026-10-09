import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen } from "lucide-react";

import { fetchMyBadge } from "@/components/mentors/mentors-data";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/_authenticated/playbooks")({
  head: () => ({
    meta: [
      { title: "Survivor playbooks — D-Void" },
      { name: "description", content: "Short, read-only notes from verified survivors on getting through each exam phase." },
      { property: "og:title", content: "Survivor playbooks — D-Void" },
      { property: "og:description", content: "Calm, phase-wise wisdom from people who made it through." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PlaybooksPage,
});

const PHASES = ["Mock slump", "Last 30 days", "Burnout", "Drop year", "Results"] as const;

async function fetchPlaybooks() {
  const { data, error } = await supabase.from("playbooks").select("id, phase, title, body, created_at").order("created_at", { ascending: false }).limit(30);
  if (error) throw new Error(error.message);
  return data ?? [];
}

function PlaybooksPage() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState<string | null>(null);
  const [phase, setPhase] = useState<string>(PHASES[0]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const list = useQuery({ queryKey: ["playbooks"], queryFn: fetchPlaybooks });
  const badge = useQuery({ queryKey: ["myBadge"], queryFn: fetchMyBadge });
  const items = (list.data ?? []).filter((p) => !filter || p.phase === filter);

  async function publish(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("playbooks").insert({ author_id: u.user!.id, phase, title: title.trim(), body: body.trim() });
    if (error) return setErr("Couldn't publish. Title needs 4+ characters, story 20+.");
    setTitle(""); setBody("");
    qc.invalidateQueries({ queryKey: ["playbooks"] });
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/80 px-5 backdrop-blur">
        <Link to="/mentors" aria-label="Back" className="text-muted-foreground"><ArrowLeft className="size-5" /></Link>
        <span className="font-display text-lg font-bold text-foreground">Survivor playbooks</span>
      </header>
      <main className="mx-auto max-w-xl space-y-6 px-5 py-8">
        <p className="text-sm text-muted-foreground">Read-only notes from verified survivors. No comments, no likes — just what helped.</p>
        <div className="flex flex-wrap gap-2">
          {[null, ...PHASES].map((p) => (
            <Button key={p ?? "all"} size="sm" variant={filter === p ? "default" : "outline"} onClick={() => setFilter(p)}>{p ?? "All"}</Button>
          ))}
        </div>

        {badge.data === "survivor" ? (
          <form onSubmit={publish} className="space-y-3 rounded-xl border border-border bg-card/80 p-5">
            <h2 className="font-semibold text-foreground">Write a playbook</h2>
            <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground" value={phase} onChange={(e) => setPhase(e.target.value)}>
              {PHASES.map((p) => <option key={p}>{p}</option>)}
            </select>
            <Input placeholder="e.g. How I handled dropping from 180 to 90" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />
            <Textarea placeholder="What actually helped…" value={body} maxLength={2000} onChange={(e) => setBody(e.target.value)} className="min-h-28" />
            {err ? <p role="alert" className="text-sm text-muted-foreground">{err}</p> : null}
            <Button type="submit">Publish</Button>
          </form>
        ) : null}

        {items.length === 0 ? (
          <div className="rounded-lg bg-muted px-4 py-5 text-sm">
            <p className="font-semibold text-foreground">No playbooks yet.</p>
            <p className="mt-1 text-muted-foreground">Verified survivors will share their notes here.</p>
          </div>
        ) : items.map((p) => (
          <article key={p.id} className="rounded-xl border border-border bg-card/80 p-5">
            <p className="text-xs font-semibold text-primary">{p.phase}</p>
            <h3 className="mt-1 flex items-start gap-2 font-semibold text-foreground"><BookOpen className="mt-0.5 size-4 shrink-0" />{p.title}</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">{p.body}</p>
          </article>
        ))}
      </main>
    </div>
  );
}
