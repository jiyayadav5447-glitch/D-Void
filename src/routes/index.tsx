import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpenCheck,
  Check,
  HeartHandshake,
  Home,
  MessageCircleHeart,
  Plus,
  UsersRound,
} from "lucide-react";

import { CreatePostDialog } from "@/components/feed/create-post-dialog";
import { FeedPostCard } from "@/components/feed/feed-post-card";
import { INITIAL_POSTS, POST_TAGS, type FeedPost, type PostTag } from "@/components/feed/feed-data";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Quietly — A calmer student support feed" },
      {
        name: "description",
        content: "A finite, anonymous support feed for students to share, relate, and hear from verified mentors.",
      },
      { property: "og:title", content: "Quietly — Student support without the scroll" },
      {
        property: "og:description",
        content: "A calm anonymous space for student support, reflection, and practical mentor guidance.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [activeTag, setActiveTag] = useState<(typeof POST_TAGS)[number]>("All");
  const [composerOpen, setComposerOpen] = useState(false);
  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [notice, setNotice] = useState<string | null>(null);
  const [expandedPosts, setExpandedPosts] = useState<Set<number>>(() => new Set());
  const [relatedPosts, setRelatedPosts] = useState<Set<number>>(() => new Set());

  const visiblePosts = useMemo(
    () => (activeTag === "All" ? posts : posts.filter((post) => post.tag === activeTag)),
    [activeTag, posts],
  );

  function addPost(message: string, tag: PostTag) {
    const newPost: FeedPost = {
      id: Date.now(),
      alias: "Silver Leaf",
      time: "Just now",
      tag,
      excerpt: message,
      hugs: 0,
    };
    setPosts((current) => [newPost, ...current].slice(0, 10));
    setActiveTag("All");
    setNotice("Your thought is now in today’s circle.");
  }

  function togglePost(setter: typeof setExpandedPosts, postId: number) {
    setter((current) => {
      const next = new Set(current);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
  }

  return (
    <div className="min-h-screen bg-background pb-28 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5 md:px-8">
          <div className="flex items-center gap-2.5">
            <div className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground">
              <MessageCircleHeart className="size-4" aria-hidden="true" />
            </div>
            <span className="font-display text-lg font-bold text-foreground">quietly</span>
          </div>
          <div className="flex items-center gap-2 rounded-full bg-safety px-3 py-1.5 text-xs font-semibold text-safety-foreground">
            <span className="size-1.5 rounded-full bg-mentor" aria-hidden="true" />
            Safe space
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-12 px-5 py-8 md:grid-cols-[minmax(0,640px)_240px] md:px-8 md:py-12">
        <section aria-labelledby="feed-title" className="min-w-0">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-primary">Today’s circle</p>
              <h1 id="feed-title" className="mt-1 font-display text-3xl font-bold text-foreground">
                You’re not alone.
              </h1>
            </div>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
              <BookOpenCheck className="size-4" aria-hidden="true" />
              {posts.length} of 10 thoughts
            </div>
          </div>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
            A small, finite feed from students navigating the same pressure. Read what helps, then step away.
          </p>

          {notice ? (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-mentor/30 bg-safety px-4 py-3 text-sm text-safety-foreground" role="status">
              <span className="flex items-center gap-2"><Check className="size-4" aria-hidden="true" />{notice}</span>
              <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)} className="h-7 px-2 text-safety-foreground">Dismiss</Button>
            </div>
          ) : null}

          <div className="mt-7 -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {POST_TAGS.map((tag) => (
              <Button
                key={tag}
                type="button"
                variant={activeTag === tag ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveTag(tag)}
                className="shrink-0 rounded-full px-4 shadow-none"
              >
                {tag === "All" ? tag : `#${tag.replace(" ", "")}`}
              </Button>
            ))}
          </div>

          <div className="mt-5 border-t border-border">
            {visiblePosts.map((post) => (
              <FeedPostCard
                key={post.id}
                post={post}
                expanded={expandedPosts.has(post.id)}
                related={relatedPosts.has(post.id)}
                onToggleExpanded={() => togglePost(setExpandedPosts, post.id)}
                onToggleRelated={() => togglePost(setRelatedPosts, post.id)}
              />
            ))}
          </div>

          {visiblePosts.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-semibold text-foreground">It’s quiet here today.</p>
              <p className="mt-1 text-sm text-muted-foreground">Try another topic, or share what’s on your mind.</p>
            </div>
          ) : (
            <div className="py-12 text-center">
              <div className="mx-auto grid size-10 place-items-center rounded-full bg-safety text-safety-foreground">
                <Check className="size-5" aria-hidden="true" />
              </div>
              <p className="mt-3 font-semibold text-foreground">You’re caught up.</p>
              <p className="mt-1 text-sm text-muted-foreground">Take a breath, close the feed, and go study.</p>
            </div>
          )}
        </section>

        <aside className="hidden md:block" aria-label="Today at a glance">
          <div className="sticky top-28 space-y-7 border-l border-border pl-7">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <BarChart3 className="size-4 text-primary" aria-hidden="true" />
                Today’s pulse
              </div>
              <div className="mt-4 space-y-3">
                {[{ label: "Keeping going", value: "44%", width: "w-[44%]" }, { label: "Feeling anxious", value: "35%", width: "w-[35%]" }, { label: "Taking it slow", value: "21%", width: "w-[21%]" }].map((item) => (
                  <div key={item.label}>
                    <div className="flex justify-between text-xs text-muted-foreground"><span>{item.label}</span><span>{item.value}</span></div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><div className={cn("h-full rounded-full bg-primary", item.width)} /></div>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">The circle refreshes tomorrow. Nothing here is ranked or recommended.</p>
            <Button type="button" onClick={() => setComposerOpen(true)} className="w-full shadow-none"><Plus />Share a thought</Button>
          </div>
        </aside>
      </main>

      <Button
        type="button"
        size="lg"
        onClick={() => setComposerOpen(true)}
        className="fixed right-5 bottom-24 z-30 h-12 rounded-full px-5 shadow-soft md:hidden"
      >
        <Plus /> Share a thought
      </Button>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card md:hidden" aria-label="Main navigation">
        <div className="mx-auto grid h-20 max-w-md grid-cols-3 px-4 pb-[env(safe-area-inset-bottom)]">
          {[{ label: "Vibe", icon: Home }, { label: "Feed", icon: HeartHandshake }, { label: "Sprint", icon: UsersRound }].map(({ label, icon: Icon }) => {
            const active = label === "Feed";
            return (
              <Button
                key={label}
                type="button"
                variant="ghost"
                onClick={() => !active && setNotice(`${label} is coming in the next build.`)}
                className={cn("h-full flex-col gap-1 rounded-none text-xs shadow-none", active ? "text-primary" : "text-muted-foreground")}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="size-5" />{label}
              </Button>
            );
          })}
        </div>
      </nav>

      <CreatePostDialog open={composerOpen} onOpenChange={setComposerOpen} onSubmit={addPost} />
    </div>
  );
}
