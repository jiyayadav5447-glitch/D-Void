import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Building2, HeartHandshake, Inbox, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

type DashboardKind = "mentor" | "admin";

// Public, data-free previews. Selecting a dashboard never assigns an account role.
export function DashboardPreview({ kind }: { kind: DashboardKind }) {
  const mentor = kind === "mentor";
  const sections = mentor ? ["Inbox", "Chat reviews", "Playbooks"] : ["Batches", "Wellbeing pulse", "Mentor applications", "Safety flags"];
  const [active, setActive] = useState(sections[0] ?? "Inbox");
  const emptyStates: Record<string, [string, string]> = {
    Inbox: ["No conversations to display", "Requests from fighters will appear in your verified mentor account."],
    "Chat reviews": ["No reviewed chats to display", "Points are awarded after a mentoring quality review."],
    Playbooks: ["No playbooks to display", "Verified survivors can publish notes for fighters."],
    Batches: ["No batches to display", "Open your institute account to create batches and share their joining codes."],
    "Wellbeing pulse": ["No batch pulse to display", "Anonymous mood totals require at least 3 students to check in."],
    "Mentor applications": ["No applications to display", "Your institute’s pending mentor applications appear in your account."],
    "Safety flags": ["No safety flags to display", "Only authorized institute reviewers can access flagged messages."],
  };
  const empty = emptyStates[active];
  const metrics = mentor ? ["Fighters helped", "Reviewed points", "Conversations"] : ["Batches", "Pending applications", "Open safety flags"];

  return (
    <div className="min-h-screen pb-12">
      <header className="border-b border-border bg-background/80">
        <div className="mx-auto flex min-h-16 max-w-3xl items-center justify-between gap-3 px-5">
          <Button asChild variant="ghost" size="sm"><Link to="/auth"><ArrowLeft />D-Void</Link></Button>
          <span className="text-xs font-medium text-muted-foreground">Preview · no account data</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-8">
        <div className="flex items-center gap-3 text-primary">
          {mentor ? <HeartHandshake className="size-7" /> : <Building2 className="size-7" />}
          <h1 className="font-display text-2xl font-bold text-foreground">{mentor ? "Mentor dashboard" : "Institute admin dashboard"}</h1>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild variant={mentor ? "secondary" : "outline"} size="sm"><Link to="/mentor-dashboard">Mentor</Link></Button>
          <Button asChild variant={mentor ? "outline" : "secondary"} size="sm"><Link to="/admin-dashboard">Institute admin</Link></Button>
        </div>
        <dl className="mt-8 grid grid-cols-3 gap-3 border-y border-border py-6">
          {metrics.map((metric) => <div key={metric}><dt className="min-h-10 text-xs text-muted-foreground">{metric}</dt><dd className="mt-2 text-2xl font-semibold text-foreground" aria-label="Not available">—</dd></div>)}
        </dl>
        <nav aria-label="Dashboard sections" className="mt-7 flex flex-wrap gap-2">
          {sections.map((section) => <Button key={section} size="sm" variant={active === section ? "secondary" : "ghost"} aria-pressed={active === section} onClick={() => setActive(section)}>{section}</Button>)}
        </nav>
        <section aria-live="polite" className="py-14 text-center">
          <Inbox className="mx-auto size-8 text-muted-foreground" />
          <h2 className="mt-4 font-semibold text-foreground">{empty?.[0]}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{empty?.[1]}</p>
        </section>
        <div className="flex items-start gap-2 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0" />
          <p>Private chats and institute records are available only to authorized accounts.</p>
        </div>
        <Button asChild className="mt-5 w-full sm:w-auto"><Link to={mentor ? "/mentors" : "/institute"}>Open my {mentor ? "mentoring" : "institute"} account</Link></Button>
      </main>
    </div>
  );
}