import { useState, type FormEvent } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { POST_TAGS, type PostTag } from "./feed-data";

const MAX_LENGTH = 500;

type CreatePostDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (message: string, tag: PostTag) => void;
};

export function CreatePostDialog({ open, onOpenChange, onSubmit }: CreatePostDialogProps) {
  const [message, setMessage] = useState("");
  const [tag, setTag] = useState<PostTag | "">("");
  const trimmedMessage = message.trim();
  const canSubmit = trimmedMessage.length >= 10 && tag !== "";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit || tag === "") return;

    onSubmit(trimmedMessage, tag);
    setMessage("");
    setTag("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-auto bottom-0 w-full max-w-none translate-y-0 gap-0 rounded-t-2xl border-x-0 border-b-0 border-border bg-background p-0 shadow-soft sm:top-1/2 sm:bottom-auto sm:max-w-lg sm:-translate-y-1/2 sm:rounded-lg sm:border">
        <DialogHeader className="border-b border-border px-5 py-5 pr-14 text-left sm:px-6">
          <DialogTitle className="font-display text-xl text-foreground">Share a thought</DialogTitle>
          <DialogDescription>Your name and identity stay private.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5 sm:px-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="thought" className="text-sm font-semibold text-foreground">
                What’s on your mind?
              </Label>
              <span className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
                {message.length}/{MAX_LENGTH}
              </span>
            </div>
            <Textarea
              id="thought"
              value={message}
              maxLength={MAX_LENGTH}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Write what you need to say. You’re among students who understand."
              className="min-h-36 resize-none rounded-lg border-border bg-card px-4 py-3 text-base shadow-none focus-visible:ring-2 md:text-base"
              autoFocus
            />
            {message.length > 0 && trimmedMessage.length < 10 ? (
              <p className="text-xs text-muted-foreground">Write at least 10 characters so others can understand.</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="post-tag" className="text-sm font-semibold text-foreground">
              Add a topic
            </Label>
            <Select value={tag} onValueChange={(value) => setTag(value as PostTag)}>
              <SelectTrigger id="post-tag" className="h-11 rounded-lg border-border bg-card shadow-none">
                <SelectValue placeholder="Choose a topic" />
              </SelectTrigger>
              <SelectContent>
                {POST_TAGS.filter((item) => item !== "All").map((item) => (
                  <SelectItem key={item} value={item}>
                    #{item.replace(" ", "")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-3 rounded-lg bg-safety px-3.5 py-3 text-safety-foreground">
            <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold">AI moderation is active</p>
              <p className="mt-0.5 text-xs leading-5 opacity-80">Keep it supportive and avoid sharing personal details.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            Posted anonymously with a random alias
          </div>

          <Button type="submit" size="lg" className="h-12 w-full rounded-lg shadow-none" disabled={!canSubmit}>
            Share anonymously
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
