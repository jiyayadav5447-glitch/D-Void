import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpenCheck, Clock, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { addSyllabusItem, fetchStudy, logStudy, removeSyllabusItem, toggleSyllabusItem } from "./mood-api";

const fmt = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ""}`.trim() : `${m}m`);

// Study time + syllabus completion, shown at the bottom of the Mood page.
export function StudyTracker() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["study"], queryFn: fetchStudy });
  const [topic, setTopic] = useState("");
  const [minutes, setMinutes] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<void>) {
    setError(null);
    try {
      await fn();
      await qc.invalidateQueries({ queryKey: ["study"] });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  const items = data?.items ?? [];
  const done = items.filter((i) => i.done).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <section aria-labelledby="study-title" className="border-t border-border py-7">
      <div className="flex items-center gap-2 font-semibold text-foreground" id="study-title">
        <BookOpenCheck className="size-4 text-primary" aria-hidden="true" />
        Study & syllabus
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-border bg-card/80 p-4">
          <p className="text-xs text-muted-foreground">Studied today</p>
          <p className="mt-1 text-xl font-bold text-foreground">{fmt(data?.todayMinutes ?? 0)}</p>
        </div>
        <div className="rounded-lg border border-border bg-card/80 p-4">
          <p className="text-xs text-muted-foreground">This month</p>
          <p className="mt-1 text-xl font-bold text-foreground">{fmt(data?.monthMinutes ?? 0)}</p>
        </div>
      </div>

      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const m = Number(minutes);
          if (!m || m <= 0 || m > 1440) return setError("Enter minutes between 1 and 1440.");
          run(async () => {
            await logStudy(Math.round(m));
            setMinutes("");
          });
        }}
      >
        <div className="relative flex-1">
          <Clock className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input type="number" inputMode="numeric" min={1} placeholder="Minutes studied" className="pl-9" value={minutes} onChange={(e) => setMinutes(e.target.value)} aria-label="Minutes studied" />
        </div>
        <Button type="submit" variant="secondary">Log time</Button>
      </form>

      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-semibold text-foreground">Syllabus completion</p>
          <p className="text-xs text-muted-foreground">{done} of {items.length} topics · {pct}%</p>
        </div>
        <Progress value={pct} className="mt-2 h-2" />

        <ul className="mt-4 space-y-2">
          {isLoading ? <li className="text-sm text-muted-foreground">Loading…</li> : null}
          {!isLoading && items.length === 0 ? (
            <li className="rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">Add your chapters or topics to track how much is done.</li>
          ) : null}
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 rounded-lg border border-border bg-card/80 px-3 py-2">
              <input type="checkbox" className="size-4 accent-primary" checked={item.done} onChange={() => run(() => toggleSyllabusItem(item.id, !item.done))} aria-label={`Mark ${item.title} done`} />
              <span className={cn("flex-1 text-sm", item.done ? "text-muted-foreground line-through" : "text-foreground")}>{item.title}</span>
              <button type="button" onClick={() => run(() => removeSyllabusItem(item.id))} className="text-muted-foreground hover:text-foreground" aria-label={`Remove ${item.title}`}>
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>

        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const t = topic.trim();
            if (!t) return;
            run(async () => {
              await addSyllabusItem(t.slice(0, 120));
              setTopic("");
            });
          }}
        >
          <Input placeholder="e.g. Physics – Rotational motion" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={120} aria-label="New syllabus topic" />
          <Button type="submit" size="icon" aria-label="Add topic"><Plus /></Button>
        </form>
      </div>

      {error ? <p role="alert" className="mt-3 text-sm text-foreground">{error}</p> : null}
    </section>
  );
}
