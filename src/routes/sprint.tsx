import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ListChecks, MessageCircleHeart, Send, Timer, UsersRound } from "lucide-react";

import { AppBottomNav } from "@/components/app-bottom-nav";
import {
  INITIAL_GOALS,
  INITIAL_MESSAGES,
  INITIAL_PARTNER,
  SPRINT_DURATION_HOURS,
  type SprintGoal,
  type SprintMessage,
  type SprintPartner,
} from "@/components/sprint/sprint-data";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sprint")({
  head: () => ({
    meta: [
      { title: "Accountability sprint — D-Void" },
      { name: "description", content: "Pair with a study partner for a focused 24-hour accountability sprint." },
      { property: "og:title", content: "Accountability sprint — D-Void" },
      { property: "og:description", content: "A temporary 24-hour study partnership with a shared goal checklist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SprintPage,
});

function SprintPage() {
  const [partner, setPartner] = useState<SprintPartner | null>(INITIAL_PARTNER);
  const [searching, setSearching] = useState(false);
  const [goals, setGoals] = useState<SprintGoal[]>(INITIAL_GOALS);
  const [messages, setMessages] = useState<SprintMessage[]>(INITIAL_MESSAGES);
  const [draft, setDraft] = useState("");

  function findPartner() {
    setSearching(true);
    // Simulated match until the matching API is connected.
    window.setTimeout(() => {
      setPartner({ alias: "Steady Fox", focus: "Competitive exam prep", endsIn: "24 hours" });
      setMessages([
        { id: 1, from: "partner", text: "Hi! I'm here for the next 24 hours. What are you working on today?", time: "Just now" },
      ]);
      setSearching(false);
    }, 1200);
  }

  function toggleGoal(id: number) {
    setGoals((current) => current.map((goal) => (goal.id === id ? { ...goal, done: !goal.done } : goal)));
  }

  function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [...current, { id: Date.now(), from: "you", text, time: "Just now" }]);
    setDraft("");
  }

  const doneCount = goals.filter((goal) => goal.done).length;

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-2.5">
            <div className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
              <MessageCircleHeart className="size-4" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold text-foreground">D-Void</span>
          </div>
          <span className="text-xs font-semibold text-muted-foreground">Ends in {SPRINT_DURATION_HOURS}h</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-12">
        <section aria-labelledby="sprint-title">
          <p className="text-sm font-semibold text-primary">24-hour accountability sprint</p>
          <h1 id="sprint-title" className="mt-1 font-display text-3xl font-bold text-foreground">Study together, briefly.</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            One partner, one day, one shared checklist. The chat disappears when the sprint ends.
          </p>

          {!partner ? (
            <div className="mt-8 rounded-xl border border-border bg-card px-6 py-10 text-center">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-safety text-safety-foreground">
                <UsersRound className="size-6" aria-hidden="true" />
              </div>
              <p className="mt-4 font-semibold text-foreground">No partner yet</p>
              <p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
                We'll match you with one anonymous student for the next {SPRINT_DURATION_HOURS} hours. No profiles, no history.
              </p>
              <Button type="button" onClick={findPartner} disabled={searching} className="mt-6 shadow-none">
                {searching ? "Finding a partner…" : "Find a study partner"}
              </Button>
            </div>
          ) : (
            <div className="mt-8 space-y-8">
              <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="grid size-10 place-items-center rounded-full bg-avatar text-sm font-bold text-avatar-foreground" aria-hidden="true">
                    {partner.alias.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{partner.alias}</p>
                    <p className="text-xs text-muted-foreground">{partner.focus}</p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                  <Timer className="size-3.5" aria-hidden="true" />
                  {partner.endsIn} left
                </span>
              </div>

              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 font-semibold text-foreground">
                    <ListChecks className="size-4 text-primary" aria-hidden="true" />
                    Shared goals
                  </div>
                  <span className="text-xs text-muted-foreground">{doneCount} of {goals.length} done</span>
                </div>
                <ul className="mt-4 space-y-2">
                  {goals.map((goal) => (
                    <li key={goal.id}>
                      <button
                        type="button"
                        onClick={() => toggleGoal(goal.id)}
                        aria-pressed={goal.done}
                        className="flex w-full items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 text-left text-sm text-foreground"
                      >
                        <span
                          className={cn(
                            "grid size-5 shrink-0 place-items-center rounded-full border border-border",
                            goal.done && "border-mentor bg-mentor text-primary-foreground",
                          )}
                          aria-hidden="true"
                        >
                          {goal.done ? <Check className="size-3" /> : null}
                        </span>
                        <span className={cn(goal.done && "text-muted-foreground line-through")}>{goal.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-semibold text-foreground">Sprint chat</p>
                <p className="mt-1 text-xs text-muted-foreground">Temporary — this conversation is deleted when the sprint ends.</p>
                <div className="mt-4 space-y-3 rounded-xl border border-border bg-card p-4">
                  {messages.length === 0 ? (
                    <p className="py-6 text-center text-sm text-muted-foreground">Say hello to get started.</p>
                  ) : (
                    messages.map((message) => (
                      <div key={message.id} className={cn("flex", message.from === "you" ? "justify-end" : "justify-start")}>
                        <div
                          className={cn(
                            "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-6",
                            message.from === "you" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                          )}
                        >
                          {message.text}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <form
                  className="mt-3 flex gap-2"
                  onSubmit={(event) => {
                    event.preventDefault();
                    sendMessage();
                  }}
                >
                  <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="Write a message…"
                    aria-label="Message your study partner"
                    className="h-11 min-w-0 flex-1 rounded-full border border-border bg-card px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
                  />
                  <Button type="submit" size="icon" disabled={!draft.trim()} aria-label="Send message" className="size-11 shrink-0 rounded-full shadow-none">
                    <Send className="size-4" />
                  </Button>
                </form>
              </div>
            </div>
          )}
        </section>
      </main>

      <AppBottomNav active="sprint" />
    </div>
  );
}
