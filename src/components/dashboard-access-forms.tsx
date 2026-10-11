import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Building2, HeartHandshake, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createInstitute } from "@/components/institute/institute-data";
import { submitMentorApplication } from "@/components/mentors/mentors-data";

// Shared unlock forms, used on the dashboard access-denied screens and on
// the sign-in page's "Here to support students?" section.

export function InstituteRegisterForm({ onDone }: { onDone?: () => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      await createInstitute(name);
      await qc.invalidateQueries({ queryKey: ["insts"] }); // unlocks the admin dashboard
      setDone(true);
      onDone?.();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-border bg-card/80 p-5 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Institute registered.</p>
        <p className="mt-1">Your institute admin dashboard is now unlocked — open it from the profile menu or the dashboard link.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-border bg-card/80 p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Building2 className="size-4 text-primary" />Register your institute
      </h2>
      <Input placeholder="Institute name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
      {err ? <p role="alert" className="text-sm text-foreground">{err}</p> : null}
      <Button type="submit" className="w-full" disabled={busy || !name.trim()}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        Register & unlock dashboard
      </Button>
    </form>
  );
}

export function MentorRequestForm() {
  const [story, setStory] = useState("");
  const [focus, setFocus] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!story.trim() || !focus.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      await submitMentorApplication(story.trim(), focus.trim());
      setSent(true);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-xl border border-border bg-card/80 p-5 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Request sent.</p>
        <p className="mt-1">An institute reviewer will verify your story. Once approved, the mentor dashboard opens automatically.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-xl border border-border bg-card/80 p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <HeartHandshake className="size-4 text-mentor" />Request mentor verification
      </h2>
      <Input placeholder="Your focus (e.g. NEET drop year, JEE mocks)" value={focus} onChange={(e) => setFocus(e.target.value)} maxLength={80} />
      <Textarea
        placeholder="Your story — what you went through and how you came out of it"
        value={story}
        onChange={(e) => setStory(e.target.value)}
        rows={4}
        maxLength={1000}
      />
      {err ? <p role="alert" className="text-sm text-foreground">{err}</p> : null}
      <Button type="submit" className="w-full" disabled={busy || !story.trim() || !focus.trim()}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        Send verification request
      </Button>
    </form>
  );
}
