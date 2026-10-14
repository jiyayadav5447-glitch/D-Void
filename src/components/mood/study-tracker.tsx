import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpenCheck, Clock, Play, Plus, Square, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { addSyllabusItem, fetchStudy, logStudy, removeSyllabusItem, toggleSyllabusItem } from "./mood-api";

const TIMER_KEY = "dvoid-study-timer-start";
const clock = (ms: number) => {
  const t = Math.floor(ms / 1000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(Math.floor(t / 3600))}:${p(Math.floor((t % 3600) / 60))}:${p(t % 60)}`;
};
const fmt = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60 ? `${m % 60}m` : ""}`.trim() : `${m}m`);

// Study time + syllabus completion, shown at the bottom of the Mood page.
export function StudyTracker() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["study"], queryFn: fetchStudy });
  const [topic, setTopic] = useState("");
  // Running timer start time, kept in this browser so a refresh doesn't lose the session.
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    const saved = Number(localStorage.getItem(TIMER_KEY));
    if (saved) setStartedAt(saved);
    setNow(Date.now());
  }, []);
  useEffect(() => {
    if (!startedAt) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [startedAt]);
  const elapsed = startedAt ? Math.max(0, now - startedAt) : 0;

  function start() {
    const t = Date.now();
    localStorage.setItem(TIMER_KEY, String(t));
    setStartedAt(t);
    setNow(t);
  }
  function stop() {
    const mins = Math.min(1440, Math.round((Date.now() - (startedAt ?? Date.now())) / 60000));
    localStorage.removeItem(TIMER_KEY);
    setStartedAt(null);
    if (mins < 1) return setError("Less than a minute — not logged.");
    run(() => logStudy(mins));
  }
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

      <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-border bg-card/80 p-4">
        <div className="flex items-center gap-2">
          <Clock className={cn("size-4", startedAt ? "text-primary" : "text-muted-foreground")} aria-hidden="true" />
          <span className="font-mono text-2xl font-bold tabular-nums text-foreground" aria-live="off">{clock(elapsed)}</span>
        </div>
        {startedAt ? (
          <Button type="button" onClick={stop}><Square /> Stop</Button>
        ) : (
          <Button type="button" variant="secondary" onClick={start}><Play /> Start studying</Button>
        )}
      </div>
      <p className="mt-1 text-xs text-muted-foreground">{startedAt ? "Timer is running. Stop it when you take a break." : "Start the timer when you sit down to study."}</p>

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
