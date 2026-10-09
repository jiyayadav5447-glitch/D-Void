import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Flame, Wind } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/reset")({
  head: () => ({
    meta: [
      { title: "Mock Test Reset — D-Void" },
      { name: "description", content: "A 2-minute grounding reset after a tough mock test: breathe, burn the thought, move on." },
      { property: "og:title", content: "Mock Test Reset — D-Void" },
      { property: "og:description", content: "One mock test is data, not your destiny. A calm 2-minute reset." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPage,
});

// 4-7-8 breathing: inhale 4s, hold 7s, exhale 8s.
const PHASES = [
  { label: "Breathe in", secs: 4, scale: "scale-100" },
  { label: "Hold", secs: 7, scale: "scale-100" },
  { label: "Breathe out", secs: 8, scale: "scale-50" },
] as const;

function ResetPage() {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(120);
  const [thought, setThought] = useState("");
  const [burning, setBurning] = useState(false);
  const [burned, setBurned] = useState(false);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setLeft((s) => (s <= 1 ? (setRunning(false), 0) : s - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setPhase((p) => (p + 1) % PHASES.length), (PHASES[phase] ?? PHASES[0]).secs * 1000);
    return () => clearTimeout(t);
  }, [running, phase]);

  function burn() {
    setBurning(true);
    // Never saved anywhere — the text only lives in memory and is cleared.
    setTimeout(() => { setThought(""); setBurning(false); setBurned(true); }, 1200);
  }

  const current = PHASES[phase] ?? PHASES[0];
  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/80 px-5 backdrop-blur">
        <Link to="/mood" aria-label="Back" className="text-muted-foreground"><ArrowLeft className="size-5" /></Link>
        <span className="font-display text-lg font-bold text-foreground">Mock Test Reset</span>
      </header>
      <main className="mx-auto max-w-xl space-y-8 px-5 py-8">
        <p className="rounded-xl border border-border bg-card/80 px-4 py-3 text-center text-sm font-semibold text-foreground">
          One mock test is data, not your destiny.
        </p>

        <section className="rounded-xl border border-border bg-card/80 p-5 text-center">
          <h2 className="flex items-center justify-center gap-2 font-semibold text-foreground"><Wind className="size-4 text-primary" />Breathe for 2 minutes</h2>
          <div className="mx-auto my-8 grid size-48 place-items-center">
            <div className={cn("grid size-48 place-items-center rounded-full bg-primary/20 transition-transform ease-in-out", running ? current.scale : "scale-75")} style={{ transitionDuration: `${running ? current.secs : 0.5}s` }}>
              <span className="text-sm font-semibold text-foreground">{running ? current.label : left === 0 ? "Well done" : "Ready"}</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")} left · 4-7-8 breathing</p>
          <Button className="mt-4" onClick={() => { if (left === 0) setLeft(120); setPhase(0); setRunning((r) => !r); }}>
            {running ? "Pause" : left === 0 ? "Again" : "Start"}
          </Button>
        </section>

        <section className="rounded-xl border border-border bg-card/80 p-5">
          <h2 className="flex items-center gap-2 font-semibold text-foreground"><Flame className="size-4 text-primary" />Burn the thought</h2>
          <p className="mt-1 text-sm text-muted-foreground">Write the guilt or doubt out. It's never saved — it disappears when you burn it.</p>
          <Textarea
            className={cn("mt-3 min-h-32 transition-all duration-1000", burning && "scale-95 opacity-0 blur-sm")}
            placeholder="I feel like I'll never make it because…"
            value={thought}
            maxLength={1000}
            onChange={(e) => { setThought(e.target.value); setBurned(false); }}
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground" role="status">{burned ? "Gone. You're lighter now." : ""}</span>
            <Button variant="outline" disabled={!thought.trim() || burning} onClick={burn}>Burn it</Button>
          </div>
        </section>
      </main>
    </div>
  );
}
