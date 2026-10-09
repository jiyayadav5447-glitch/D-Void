import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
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
  fetchMentorInbox,
  fetchMentors,
  fetchMessages,
  fetchMyApplication,
  fetchMyBadge,
  fetchMyStats,
  getCurrentUserId,
  openConversation,
  sendMessage,
  submitMentorApplication,
  type Mentor,
  type MentorConversation,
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
type ActiveChat = { conversation: MentorConversation; title: string; isMentor: boolean };

function MentorsPage() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<View>("list");
  const [activeChat, setActiveChat] = useState<ActiveChat | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  // Real, verified survivors only — never fake profiles.
  const mentorsQuery = useQuery({ queryKey: ["mentors"], queryFn: fetchMentors });
  const applicationQuery = useQuery({ queryKey: ["my-mentor-application"], queryFn: fetchMyApplication });
  const badgeQuery = useQuery({ queryKey: ["my-badge"], queryFn: fetchMyBadge });
  const meQuery = useQuery({ queryKey: ["me-id"], queryFn: getCurrentUserId });
  const isSurvivor = badgeQuery.data === "survivor";
  const inboxQuery = useQuery({
    queryKey: ["mentor-inbox"],
    queryFn: fetchMentorInbox,
    enabled: isSurvivor,
    refetchInterval: 15000,
  });
  const statsQuery = useQuery({ queryKey: ["my-mentor-stats"], queryFn: fetchMyStats, enabled: isSurvivor });

  async function startChat(mentor: Mentor) {
    setOpenError(null);
    try {
      const conversation = await openConversation(mentor.id);
      setActiveChat({ conversation, title: mentor.alias, isMentor: false });
      setView("chat");
    } catch (err) {
      setOpenError(err instanceof Error ? err.message : "Couldn't open this conversation.");
    }
  }

  const mentors = (mentorsQuery.data ?? []).filter((m) => m.id !== meQuery.data);
  const application = applicationQuery.data ?? null;
  const inbox = inboxQuery.data ?? [];

  return (
    <div className="min-h-screen pb-28 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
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
            <Link to="/playbooks" className="mb-5 flex items-center justify-between rounded-xl border border-border bg-card/80 px-4 py-3 text-sm font-semibold text-foreground">
              Read survivor playbooks <span className="text-primary">→</span>
            </Link>
            <p className="text-sm font-semibold text-primary">Free one-to-one</p>
            <h1 id="mentors-title" className="mt-1 font-display text-3xl font-bold text-foreground">
              Talk to a survivor.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Every mentor here once fought the same battle — and every one is reviewed first. They don't need to be
              online: leave a message asking for help or advice, and they'll reply when they can.
            </p>

            {isSurvivor ? (
              <div className="mt-8 rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-sm font-semibold text-foreground">Your mentoring</h2>
                  <span className="flex items-center gap-1 rounded-full bg-safety px-2 py-0.5 text-[10px] font-semibold text-safety-foreground">
                    <ShieldCheck className="size-3" aria-hidden="true" />
                    Survivor
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-muted px-3 py-3">
                    <p className="text-xs text-muted-foreground">Fighters helped</p>
                    <p className="mt-1 font-display text-2xl font-bold text-foreground">
                      {statsQuery.data?.peopleHelped ?? 0}
                    </p>
                  </div>
                  <div className="rounded-lg bg-muted px-3 py-3">
                    <p className="text-xs text-muted-foreground">Points earned</p>
                    <p className="mt-1 font-display text-2xl font-bold text-foreground">{statsQuery.data?.points ?? 0}</p>
                  </div>
                </div>
                <p className="mt-3 text-xs leading-5 text-muted-foreground">
                  Our team reviews your chats and awards points based on how well you mentored. Points can be
                  redeemed for rewards later.
                </p>
                <h3 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Inbox</h3>
                {inbox.length === 0 ? (
                  <p className="mt-2 text-sm text-muted-foreground">No messages yet. Fighters will reach out here.</p>
                ) : (
                  <ul className="mt-2 space-y-2">
                    {inbox.map((conversation, index) => (
                      <li key={conversation.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveChat({ conversation, title: `Fighter ${inbox.length - index}`, isMentor: true });
                            setView("chat");
                          }}
                          className="flex w-full items-center justify-between rounded-lg border border-border px-4 py-3 text-left"
                        >
                          <span className="text-sm font-medium text-foreground">Fighter {inbox.length - index}</span>
                          <span className="text-xs text-muted-foreground">
                            {conversation.reviewStatus === "reviewed"
                              ? `+${conversation.pointsAwarded} pts`
                              : "Awaiting review"}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}

            {openError ? (
              <p role="alert" className="mt-6 rounded-lg bg-muted px-3 py-2 text-sm text-foreground">
                {openError}
              </p>
            ) : null}

            {mentorsQuery.isLoading ? (
              <p className="mt-8 text-sm text-muted-foreground">Looking for survivors…</p>
            ) : mentors.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-border bg-card px-5 py-10 text-center">
                <p className="text-sm font-semibold text-foreground">No verified survivors yet.</p>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-muted-foreground">
                  Every mentor here is a real, verified survivor — never a fake profile. Check back soon, or share a
                  thought in the Circle meanwhile.
                </p>
              </div>
            ) : (
              <ul className="mt-8 space-y-3">
                {mentors.map((mentor: Mentor) => (
                  <li key={mentor.id}>
                    <div className="flex w-full items-center gap-4 rounded-xl border border-border bg-card px-5 py-4">
                      <div
                        className="grid size-11 shrink-0 place-items-center rounded-full bg-avatar text-sm font-bold text-avatar-foreground"
                        aria-hidden="true"
                      >
                        {mentor.alias.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">{mentor.alias}</p>
                          <span className="flex items-center gap-1 rounded-full bg-safety px-2 py-0.5 text-[10px] font-semibold text-safety-foreground">
                            <ShieldCheck className="size-3" aria-hidden="true" />
                            Verified survivor
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Helped {mentor.peopleHelped} {mentor.peopleHelped === 1 ? "fighter" : "fighters"} ·{" "}
                          {mentor.points} pts
                        </p>
                      </div>
                      <Button type="button" size="sm" onClick={() => startChat(mentor)}>
                        Message
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {!isSurvivor ? (
              <div className="mt-10 rounded-xl border border-border bg-card p-5">
                <div className="flex items-start gap-3">
                  <div className="grid size-10 shrink-0 place-items-center rounded-full bg-safety text-safety-foreground">
                    <ShieldQuestion className="size-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-sm font-semibold text-foreground">Made it through? Become a mentor.</h2>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      Help fighters who stand where you once stood, and earn points for every person you help. Every
                      application is reviewed by our team first.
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
                            You're a verified survivor.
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
            ) : null}

            <p className="mt-6 flex items-center gap-2 text-xs leading-5 text-muted-foreground">
              <HeartHandshake className="size-4 shrink-0" aria-hidden="true" />
              Conversations are free and anonymous. Our team may review chats only to keep them safe and award points.
            </p>
          </section>
        ) : view === "apply" ? (
          <MentorApplicationForm
            onSubmitted={async () => {
              await queryClient.invalidateQueries({ queryKey: ["my-mentor-application"] });
              setView("list");
            }}
          />
        ) : activeChat && meQuery.data ? (
          <MentorChat chat={activeChat} meId={meQuery.data} />
        ) : null}
      </main>

      <AppBottomNav active="mentors" />
    </div>
  );
}

// Asynchronous chat: messages persist, the other side replies whenever they can.
function MentorChat({ chat, meId }: { chat: ActiveChat; meId: string }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState("");
  const key = ["mentor-messages", chat.conversation.id];
  const messagesQuery = useQuery({
    queryKey: key,
    queryFn: () => fetchMessages(chat.conversation.id),
    refetchInterval: 8000,
  });
  const sendMutation = useMutation({
    mutationFn: (text: string) => sendMessage(chat.conversation.id, text),
    onSuccess: () => {
      setDraft("");
      queryClient.invalidateQueries({ queryKey: key });
    },
  });
  const messages = messagesQuery.data ?? [];

  return (
    <section aria-labelledby="chat-title">
      <div className="flex items-center gap-3">
        <div
          className="grid size-11 place-items-center rounded-full bg-avatar text-sm font-bold text-avatar-foreground"
          aria-hidden="true"
        >
          {chat.title.charAt(0)}
        </div>
        <div>
          <h1 id="chat-title" className="font-display text-xl font-bold text-foreground">
            {chat.title}
          </h1>
          <p className="text-xs text-muted-foreground">
            {chat.isMentor ? "Reply when you can — every helpful answer counts." : "They'll reply when they can."}
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-3 rounded-xl border border-border bg-card p-4">
        {messages.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {chat.isMentor ? "No messages yet." : "Say what's on your mind — ask for help or a suggestion."}
          </p>
        ) : (
          messages.map((message) => {
            const mine = message.senderId === meId;
            return (
              <div key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-6",
                    mine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
                  )}
                >
                  {message.text}
                </div>
              </div>
            );
          })
        )}
      </div>

      {sendMutation.isError ? (
        <p role="alert" className="mt-2 text-xs text-muted-foreground">
          Message couldn't be sent. Please try again.
        </p>
      ) : null}

      <form
        className="mt-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (text) sendMutation.mutate(text);
        }}
      >
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          maxLength={2000}
          placeholder={`Message ${chat.title}…`}
          aria-label={`Message ${chat.title}`}
          className="h-11 min-w-0 flex-1 rounded-full border border-border bg-card px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!draft.trim() || sendMutation.isPending}
          aria-label="Send message"
          className="size-11 shrink-0 rounded-full shadow-none"
        >
          <Send className="size-4" />
        </Button>
      </form>
    </section>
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
