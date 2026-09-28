import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, HeartHandshake, MessageCircleHeart, Send, ShieldCheck } from "lucide-react";

import { AppBottomNav } from "@/components/app-bottom-nav";
import { INITIAL_MENTOR_MESSAGES, MENTORS, type Mentor, type MentorMessage } from "@/components/mentors/mentors-data";
import { ProfileChip } from "@/components/profile-chip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/mentors")({
  head: () => ({
    meta: [
      { title: "Talk to a survivor — D-Void" },
      { name: "description", content: "Free one-to-one conversations with verified mentors who survived the same exam pressure." },
      { property: "og:title", content: "Talk to a survivor — D-Void" },
      { property: "og:description", content: "Free one-to-one chats with survivors who have been exactly where you are." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MentorsPage,
});

function MentorsPage() {
  const [activeMentor, setActiveMentor] = useState<Mentor | null>(null);
  const [messages, setMessages] = useState<MentorMessage[]>(INITIAL_MENTOR_MESSAGES);
  const [draft, setDraft] = useState("");

  function openChat(mentor: Mentor) {
    setActiveMentor(mentor);
    setMessages([
      {
        id: 1,
        from: "mentor",
        text: `Hi, I'm ${mentor.alias}. I've been where you are — ask me anything. This chat is free and just between us.`,
      },
    ]);
    setDraft("");
  }

  function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [...current, { id: Date.now(), from: "you", text }]);
    setDraft("");
  }

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            {activeMentor ? (
              <Button type="button" variant="ghost" size="icon" onClick={() => setActiveMentor(null)} aria-label="Back to mentors" className="-ml-2 shrink-0 rounded-full text-muted-foreground">
                <ArrowLeft />
              </Button>
            ) : null}
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <MessageCircleHeart className="size-4" aria-hidden="true" />
            </div>
            <span className="truncate font-display text-lg font-bold text-foreground">D-Void</span>
          </div>
          <ProfileChip className="shrink-0" />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-12">
        {!activeMentor ? (
          <section aria-labelledby="mentors-title">
            <p className="text-sm font-semibold text-primary">Free one-to-one</p>
            <h1 id="mentors-title" className="mt-1 font-display text-3xl font-bold text-foreground">Talk to a survivor.</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Every mentor here once fought the same battle you're fighting now. Pick one and start a private, free conversation.
            </p>

            {MENTORS.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-border bg-card px-5 py-10 text-center">
                <p className="text-sm font-semibold text-foreground">No survivors online right now.</p>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-muted-foreground">
                  Every mentor here is a real, verified survivor — never a fake profile. Check back soon, or share a thought in the Circle meanwhile.
                </p>
              </div>
            ) : null}
            <ul className="mt-8 space-y-3">
              {MENTORS.map((mentor) => (
                <li key={mentor.id}>
                  <button
                    type="button"
                    onClick={() => openChat(mentor)}
                    className="flex w-full items-center gap-4 rounded-xl border border-border bg-card px-5 py-4 text-left"
                  >
                    <div className="grid size-11 shrink-0 place-items-center rounded-full bg-avatar text-sm font-bold text-avatar-foreground" aria-hidden="true">
                      {mentor.alias.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-foreground">{mentor.alias}</p>
                        <span className="flex items-center gap-1 rounded-full bg-safety px-2 py-0.5 text-[10px] font-semibold text-safety-foreground">
                          <ShieldCheck className="size-3" aria-hidden="true" />
                          Survivor
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{mentor.story}</p>
                      <p className="mt-0.5 text-xs font-medium text-primary">{mentor.focus}</p>
                    </div>
                    <span className={cn("flex shrink-0 items-center gap-1.5 text-xs", mentor.online ? "text-mentor" : "text-muted-foreground")}>
                      <span className={cn("size-1.5 rounded-full", mentor.online ? "bg-mentor" : "bg-muted")} aria-hidden="true" />
                      {mentor.online ? "Online" : "Away"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>

            <p className="mt-6 flex items-center gap-2 text-xs leading-5 text-muted-foreground">
              <HeartHandshake className="size-4 shrink-0" aria-hidden="true" />
              Conversations are free, anonymous, and never shown to other students.
            </p>
          </section>
        ) : (
          <section aria-labelledby="chat-title">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-full bg-avatar text-sm font-bold text-avatar-foreground" aria-hidden="true">
                {activeMentor.alias.charAt(0)}
              </div>
              <div>
                <h1 id="chat-title" className="font-display text-xl font-bold text-foreground">{activeMentor.alias}</h1>
                <p className="flex items-center gap-1 text-xs font-semibold text-mentor">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  Survivor · {activeMentor.focus}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-3 rounded-xl border border-border bg-card p-4">
              {messages.map((message) => (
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
              ))}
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
                placeholder={`Message ${activeMentor.alias}…`}
                aria-label={`Message ${activeMentor.alias}`}
                className="h-11 min-w-0 flex-1 rounded-full border border-border bg-card px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
              />
              <Button type="submit" size="icon" disabled={!draft.trim()} aria-label="Send message" className="size-11 shrink-0 rounded-full shadow-none">
                <Send className="size-4" />
              </Button>
            </form>
          </section>
        )}
      </main>

      <AppBottomNav active="mentors" />
    </div>
  );
}
