import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Building2, HeartHandshake, Loader2, Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createInstitute } from "@/components/institute/institute-data";
import { submitMentorApplication } from "@/components/mentors/mentors-data";

// Shown when a signed-in user opens a dashboard they are not authorized for.
// Each screen offers the unlock action right here: register an institute
// (admin) or submit a mentor verification request (mentor).
export function DashboardAccessDenied({ kind }: { kind: "mentor" | "admin" }) {
  return (
    <div className="flex min-h-screen flex-col items-center px-6 py-14">
      <div className="w-full max-w-sm">
        <div className="grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
          <Lock className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-foreground">
          {kind === "mentor" ? "Verified mentors only" : "Institute admins only"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {kind === "mentor"
            ? "This dashboard opens only for accounts verified as survivors. Send a verification request below — an institute reviewer will verify you."
            : "This dashboard opens only for institute admin accounts. Register your institute below to unlock it instantly."}
        </p>
        {kind === "mentor" ? <MentorRequestForm /> : <InstituteRegisterForm />}
        <Button asChild variant="ghost" className="mt-6 w-full text-muted-foreground">
          <Link to="/"><ArrowLeft />Back to app</Link>
        </Button>
      </div>
    </div>
  );
}

function InstituteRegisterForm() {
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setErr(null);
    try {
      await createInstitute(name);
      await qc.invalidateQueries({ queryKey: ["insts"] }); // unlocks this dashboard
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 rounded-xl border border-border bg-card/80 p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Building2 className="size-4 text-primary" />Register your institute
      </h2>
      <Input placeholder="Institute name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} />
      {err ? <p role="alert" className="text-sm text-foreground">{err}</p> : null}
      <Button type="submit" className="w-full" disabled={busy || !name.trim()}>
        {busy ? <Loader2 className="size-4 animate-spin" /> : null}
        Register & open dashboard
      </Button>
    </form>
  );
}

function MentorRequestForm() {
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
      <div className="mt-6 rounded-xl border border-border bg-card/80 p-5 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Request sent.</p>
        <p className="mt-1">An institute reviewer will verify your story. Once approved, this dashboard opens automatically.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-3 rounded-xl border border-border bg-card/80 p-5">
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
