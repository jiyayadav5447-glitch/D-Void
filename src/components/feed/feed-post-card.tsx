import { useState } from "react";
import { BadgeCheck, ChevronDown, HeartHandshake } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { FeedPost } from "./feed-data";

type FeedPostCardProps = {
  post: FeedPost;
};

export function FeedPostCard({ post }: FeedPostCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [related, setRelated] = useState(false);

  return (
    <article className="border-b border-border py-6 first:pt-2">
      <div className="flex items-start gap-3">
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-avatar text-xs font-bold text-avatar-foreground" aria-hidden="true">
          {post.alias.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-semibold text-foreground">{post.alias}</span>
            <span className="text-xs text-muted-foreground">{post.time}</span>
          </div>
          <Badge variant="secondary" className="mt-2 border-0 bg-tag px-2 py-0.5 font-medium text-tag-foreground hover:bg-tag">
            #{post.tag.replace(" ", "")}
          </Badge>
        </div>
      </div>

      <p className="mt-4 text-[15px] leading-7 text-foreground">{post.excerpt}</p>

      {expanded && post.story ? (
        <div className="animate-in fade-in slide-in-from-top-1 duration-200">
          <p className="mt-3 text-[15px] leading-7 text-muted-foreground">{post.story}</p>
          {post.mentorReply ? (
            <div className="mt-5 border-l-2 border-mentor pl-4">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                <BadgeCheck className="size-4 text-mentor" aria-hidden="true" />
                {post.mentorReply.name}
                <span className="font-normal text-muted-foreground">· {post.mentorReply.role}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{post.mentorReply.message}</p>
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="mt-4 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={related}
          onClick={() => setRelated((value) => !value)}
          className={cn("-ml-3 gap-2 text-muted-foreground shadow-none hover:text-foreground", related && "text-primary")}
        >
          <HeartHandshake className={cn("size-4", related && "fill-current")} />
          {related ? post.hugs + 1 : post.hugs} relate
        </Button>

        {post.story ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
            className="-mr-3 gap-1.5 text-primary shadow-none"
          >
            {expanded ? "Show less" : "Read more"}
            <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
          </Button>
        ) : null}
      </div>
    </article>
  );
}