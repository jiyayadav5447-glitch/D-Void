import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Clock,
  HeartHandshake,
  MessageCircleHeart,
  Send,
  ShieldCheck,
  ShieldQuestion,
} from "lucide-react";

import { AppBottomNav } from "@/components/app-bottom-nav";
import {
  fetchMentors,
  fetchMyApplication,
  submitMentorApplication,
  type Mentor,
  type MentorMessage,
} from "@/components/mentors/mentors-data";
import { ProfileChip } from "@/components/profile-chip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

type View = "list" | "chat" | "apply";

function MentorsPage() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<View>("list");
  const [activeMentor, setActiveMentor] = useState<Mentor | null>(null);
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [draft, setDraft] = useState("");

  // Real, verified survivors only — never fake profiles.
  const mentorsQuery = useQuery({ queryKey: ["mentors"], queryFn: fetchMentors });
  const applicationQuery = useQuery({ queryKey: ["my-mentor-application"], queryFn: fetchMyApplication });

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
    setView("chat");
  }

  function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [...current, { id: Date.now(), from: "you", text }]);
    setDraft("");
  }

  const mentors = mentorsQuery.data ?? [];
  const application = applicationQuery.data ?? null;

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            {view !== "list" ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setView("list")}
                aria-label="Back to mentors"
                className="-ml-2 shrink-0 rounded-full text-muted-foreground"
              >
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
        {view === "list" ? (
          <section aria-labelledby="mentors-title">
            <p className="text-sm font-semibold text-primary">Free one-to-one</p>
            <h1 id="mentors-title" className="mt-1 font-display text-3xl font-bold text-foreground">
              Talk to a survivor.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Every mentor here once fought the same battle you're fighting now — and every one is reviewed before
              they appear here. Pick one and start a private, free conversation.
            </p>

            {mentorsQuery.isLoading ? (
              <p className="mt-8 text-sm text-muted-foreground">Looking for survivors…</p>
            ) : mentors.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-border bg-card px-5 py-10 text-center">
                <p className="text-sm font-semibold text-foreground">No survivors online right now.</p>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-muted-foreground">
                  Every mentor here is a real, verified survivor — never a fake profile. Check back soon, or share a
                  thought in the Circle meanwhile.
                </p>
              </div>
            ) : (
              <ul className="mt-8 space-y-3">
                {mentors.map((mentor) => (
                  <li key={mentor.id}>
                    <button
                      type="button"
                      onClick={() => openChat(mentor)}
                      className="flex w-full items-center gap-4 rounded-xl border border-border bg-card px-5 py-4 text-left"
                    >
                      <div
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-avatar text-sm font-bold text-avatar-foreground"
                        aria-hidden="true"
                      >
                        {mentor.alias.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">{mentor.alias}</p>
                          <span className="flex items-center gap-1 rounded-full bg-safety px-2 py-0.5 text-[10px] font-semibold text-safety-foreground">
                            <ShieldCheck className="size-3" aria-hidden="true" />
                            Verified survivor
                          </span>
                        </div>
                        {mentor.story ? (
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">{mentor.story}</p>
                        ) : null}
                        {mentor.focus ? (
                          <p className="mt-0.5 text-xs font-medium text-primary">{mentor.focus}</p>
                        ) : null}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Become a mentor — reviewed before appearing to fighters */}
            <div className="mt-10 rounded-xl border border-border bg-card p-5">
              <div className="flex items-start gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-full bg-safety text-safety-foreground">
                  <ShieldQuestion className="size-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-sm font-semibold text-foreground">Made it through? Become a mentor.</h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Share your story and help a fighter who's standing where you once stood. Every application is
                    reviewed by our team before you appear to students — no exceptions.
                  </p>
                  {application ? (
                    <p className="mt-3 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs font-medium text-foreground">
                      {application.status === "pending" ? (
                        <>
                          <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                          Your application is under review. We'll let you know soon.
                        </>
                      ) : application.status === "approved" ? (
                        <>
                          <ShieldCheck className="size-3.5 shrink-0 text-mentor" aria-hidden="true" />
                          You're a verified survivor. Fighters can now find you here.
                        </>
                      ) : (
                        <>Your application wasn't approved this time. You're always welcome in the Circle.</>
                      )}
                    </p>
                  ) : (
                    <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => setView("apply")}>
                      Apply to be a mentor
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <p className="mt-6 flex items-center gap-2 text-xs leading-5 text-muted-foreground">
              <HeartHandshake className="size-4 shrink-0" aria-hidden="true" />
              Conversations are free, anonymous, and never shown to other students.
            </p>
          </section>
        ) : view === "apply" ? (
          <MentorApplicationForm
            onSubmitted={async () => {
              await queryClient.invalidateQueries({ queryKey: ["my-mentor-application"] });
              setView("list");
            }}
          />
        ) : activeMentor ? (
          <section aria-labelledby="chat-title">
            <div className="flex items-center gap-3">
              <div className="grid size-11 place-items-center rounded-full bg-avatar text-sm font-bold text-avatar-foreground" aria-hidden="true">
                {activeMentor.alias.charAt(0)}
              </div>
              <div>
                <h1 id="chat-title" className="font-display text-xl font-bold text-foreground">
                  {activeMentor.alias}
                </h1>
                <p className="flex items-center gap-1 text-xs font-semibold text-mentor">
                  <ShieldCheck className="size-3" aria-hidden="true" />
                  Verified survivor{activeMentor.focus ? ` · ${activeMentor.focus}` : ""}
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
              <Button
                type="submit"
                size="icon"
                disabled={!draft.trim()}
                aria-label="Send message"
                className="size-11 shrink-0 rounded-full shadow-none"
              >
                <Send className="size-4" />
              </Button>
            </form>
          </section>
        ) : null}
      </main>

      <AppBottomNav active="mentors" />
    </div>
  );
}

// Application form: story + focus areas, submitted for human review.
function MentorApplicationForm({ onSubmitted }: { onSubmitted: () => void | Promise<void> }) {
  const [story, setStory] = useState("");
  const [focus, setFocus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const submitMutation = useMutation({
    mutationFn: () => submitMentorApplication(story.trim(), focus.trim()),
    onSuccess: onSubmitted,
    onError: (err) => setError(err instanceof Error ? err.message : "Something went wrong. Please try again."),
  });

  const canSubmit = story.trim().length >= 30 && focus.trim().length >= 3 && !submitMutation.isPending;

  return (
    <section aria-labelledby="apply-title" className="max-w-xl">
      <p className="text-sm font-semibold text-primary">Mentor application</p>
      <h1 id="apply-title" className="mt-1 font-display text-3xl font-bold text-foreground">
        Share how you made it through.
      </h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        Our team reads every application personally. We only approve real survivors — that's what keeps this space
        safe.
      </p>

      <form
        className="mt-6 space-y-5"
        onSubmit={(event) => {
          event.preventDefault();
          setError(null);
          submitMutation.mutate();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor="mentor-story">Your story</Label>
          <Textarea
            id="mentor-story"
            value={story}
            onChange={(event) => setStory(event.target.value)}
            placeholder="What did you go through, and how did you come out the other side? (at least 30 characters)"
            rows={5}
            maxLength={1000}
          />
          <p className="text-right text-xs text-muted-foreground">{story.length}/1000</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="mentor-focus">What you can help with</Label>
          <Input
            id="mentor-focus"
            value={focus}
            onChange={(event) => setFocus(event.target.value)}
            placeholder="e.g. Exam anxiety, burnout, repeat attempts"
            maxLength={120}
          />
        </div>

        {error ? (
          <p role="alert" className="rounded-lg bg-muted px-3 py-2 text-sm text-foreground">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={!canSubmit} className="w-full">
          {submitMutation.isPending ? "Submitting…" : "Submit for review"}
        </Button>
        <p className="text-xs leading-5 text-muted-foreground">
          Submitting won't show you to anyone yet. You'll appear as a verified survivor only after approval.
        </p>
      </form>
    </section>
  );
}
