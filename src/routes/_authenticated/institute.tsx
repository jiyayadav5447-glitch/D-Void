import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Building2, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  createBatch, createInstitute, fetchBatches, fetchFlags, fetchMyBatch, fetchMyInstitutes,
  fetchPendingApplications, fetchPulse, joinBatch, leaveBatch, resolveFlag, reviewApplication,
} from "@/components/institute/institute-data";

export const Route = createFileRoute("/_authenticated/institute")({
  head: () => ({
    meta: [
      { title: "Batch code & institute — D-Void" },
      { name: "description", content: "Join your coaching batch or review your institute's anonymous wellbeing pulse." },
      { property: "og:title", content: "Batch code & institute — D-Void" },
      { property: "og:description", content: "Join a batch with a code, or manage your institute on D-Void." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InstitutePage,
});

function InstitutePage() {
  const qc = useQueryClient();
  const [err, setErr] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [instName, setInstName] = useState("");
  const [batchName, setBatchName] = useState("");
  const myBatch = useQuery({ queryKey: ["myBatch"], queryFn: fetchMyBatch });
  const insts = useQuery({ queryKey: ["insts"], queryFn: fetchMyInstitutes });
  const isAdmin = (insts.data?.length ?? 0) > 0;
  const batches = useQuery({ queryKey: ["batches"], queryFn: fetchBatches, enabled: isAdmin });
  const apps = useQuery({ queryKey: ["apps"], queryFn: fetchPendingApplications, enabled: isAdmin });
  const flags = useQuery({ queryKey: ["flags"], queryFn: fetchFlags, enabled: isAdmin });

  async function run(fn: () => Promise<unknown>) {
    setErr(null);
    try { await fn(); await qc.invalidateQueries(); } catch (e) { setErr(e instanceof Error ? e.message : "Something went wrong."); }
  }

  return (
    <div className="min-h-screen pb-16">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-border bg-background/80 px-5 backdrop-blur">
        <Link to="/" aria-label="Back" className="text-muted-foreground"><ArrowLeft className="size-5" /></Link>
        <span className="font-display text-lg font-bold text-foreground">Batch & institute</span>
      </header>
      <main className="mx-auto max-w-xl space-y-8 px-5 py-8">
        {err ? <p role="alert" className="rounded-lg bg-muted px-3 py-2 text-sm text-foreground">{err}</p> : null}

        <section className="rounded-xl border border-border bg-card/80 p-5">
          <h2 className="font-semibold text-foreground">Your batch</h2>
          {myBatch.data ? (
            <div className="mt-2 text-sm text-muted-foreground">
              You're in <b className="text-foreground">{myBatch.data.batchName}</b> · {myBatch.data.instituteName}. Your institute only sees anonymous totals.
              <div><Button variant="outline" size="sm" className="mt-3" onClick={() => run(leaveBatch)}>Leave batch</Button></div>
            </div>
          ) : (
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (code.trim()) run(() => joinBatch(code)); }}>
              <Input placeholder="Enter batch code (optional)" value={code} onChange={(e) => setCode(e.target.value)} maxLength={12} />
              <Button type="submit">Join</Button>
            </form>
          )}
        </section>

        {!isAdmin ? (
          <section className="rounded-xl border border-border bg-card/80 p-5">
            <h2 className="flex items-center gap-2 font-semibold text-foreground"><Building2 className="size-4" />Register an institute</h2>
            <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); run(() => createInstitute(instName)); }}>
              <Input placeholder="Institute name" value={instName} onChange={(e) => setInstName(e.target.value)} />
              <Button type="submit">Create</Button>
            </form>
          </section>
        ) : (
          <>
            <section className="rounded-xl border border-border bg-card/80 p-5">
              <h2 className="font-semibold text-foreground">{insts.data?.[0]?.name} — batches</h2>
              <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); const id = insts.data?.[0]?.id; if (id) run(() => createBatch(id, batchName)); }}>
                <Input placeholder="New batch name" value={batchName} onChange={(e) => setBatchName(e.target.value)} />
                <Button type="submit">Add</Button>
              </form>
              <ul className="mt-4 space-y-3">
                {(batches.data ?? []).map((b) => <BatchPulse key={b.id} id={b.id} name={b.name} code={b.code} />)}
              </ul>
            </section>

            <section className="rounded-xl border border-border bg-card/80 p-5">
              <h2 className="font-semibold text-foreground">Mentor applications</h2>
              {(apps.data ?? []).length === 0 ? <p className="mt-2 text-sm text-muted-foreground">No pending applications.</p> : null}
              {(apps.data ?? []).map((a) => (
                <div key={a.id} className="mt-3 rounded-lg bg-muted p-3 text-sm">
                  <p className="font-medium text-foreground">{a.focus}</p>
                  <p className="mt-1 text-muted-foreground">{a.story}</p>
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => run(() => reviewApplication(a.id, true))}>Approve</Button>
                    <Button size="sm" variant="outline" onClick={() => run(() => reviewApplication(a.id, false))}>Reject</Button>
                  </div>
                </div>
              ))}
            </section>

            <section className="rounded-xl border border-border bg-card/80 p-5">
              <h2 className="flex items-center gap-2 font-semibold text-foreground"><ShieldAlert className="size-4" />AI safety flags</h2>
              {(flags.data ?? []).length === 0 ? <p className="mt-2 text-sm text-muted-foreground">No flagged mentor messages.</p> : null}
              {(flags.data ?? []).map((f) => (
                <div key={f.id} className="mt-3 rounded-lg bg-muted p-3 text-sm">
                  <p className="font-medium text-foreground">{f.category} · {f.severity}</p>
                  <p className="mt-1 italic text-foreground">"{f.body ?? "…"}"</p>
                  <p className="mt-1 text-muted-foreground">{f.reason}</p>
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => run(() => resolveFlag(f.id, "actioned"))}>Mark actioned</Button>
                    <Button size="sm" variant="outline" onClick={() => run(() => resolveFlag(f.id, "dismissed"))}>Dismiss</Button>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  );
}

function BatchPulse({ id, name, code }: { id: string; name: string; code: string }) {
  const pulse = useQuery({ queryKey: ["pulse", id], queryFn: () => fetchPulse(id) });
  const rows = pulse.data ?? [];
  const total = rows.reduce((a, r) => a + r.checkins, 0);
  const members = rows[0]?.members ?? 0;
  return (
    <li className="rounded-lg bg-muted p-3 text-sm">
      <div className="flex justify-between"><span className="font-medium text-foreground">{name}</span><span className="font-mono text-primary">{code}</span></div>
      <p className="text-xs text-muted-foreground">{members} students joined</p>
      {total === 0 ? (
        <p className="mt-1 text-xs text-muted-foreground">Pulse appears once at least 3 students check in (keeps everyone anonymous).</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {rows.filter((r) => r.mood).map((r) => (
            <li key={r.mood} className="flex justify-between text-xs"><span className="text-foreground">{r.mood}</span><span className="text-muted-foreground">{Math.round((r.checkins / total) * 100)}%</span></li>
          ))}
        </ul>
      )}
    </li>
  );
}
