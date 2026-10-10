import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, HeartHandshake, Loader2, MailCheck, ShieldCheck } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { joinBatch } from "@/components/institute/institute-data";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Batch code typed at sign-up is remembered until the first successful
// sign-in (email confirmation may happen in another session).
const PENDING_BATCH_KEY = "dvoid-pending-batch-code";

async function joinPendingBatch() {
  const code = window.localStorage.getItem(PENDING_BATCH_KEY);
  if (!code) return;
  window.localStorage.removeItem(PENDING_BATCH_KEY);
  try {
    await joinBatch(code);
  } catch {
    // Invalid/expired code shouldn't block sign-in; the student can join
    // later from the profile menu.
    window.localStorage.setItem(PENDING_BATCH_KEY, code);
  }
}

// Public sign-in / sign-up screen. Shown on first launch; everything else
// lives behind the _authenticated gate.
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — D-Void" },
      { name: "description", content: "Sign in to D-Void, a calm anonymous support space for students." },
      { property: "og:title", content: "Sign in — D-Void" },
      { property: "og:description", content: "Sign in to D-Void, a calm anonymous support space for students." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type Mode = "sign-in" | "sign-up";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [batchCode, setBatchCode] = useState("");
  const [busy, setBusy] = useState<"email" | "google" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [awaitingConfirm, setAwaitingConfirm] = useState(false);

  // Already signed in (or returning from Google) → go straight to the app.
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: "/", replace: true });
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        void joinPendingBatch().finally(() => navigate({ to: "/", replace: true }));
      }
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy("email");
    try {
      const code = batchCode.trim();
      if (code) window.localStorage.setItem(PENDING_BATCH_KEY, code);
      if (mode === "sign-in") {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        // onAuthStateChange navigates us home.
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (signUpError) throw signUpError;
        // Email confirmation is on: no session until the link is clicked.
        if (!data.session) setAwaitingConfirm(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  async function handleGoogle() {
    setError(null);
    setBusy("google");
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      setError("Google sign-in didn't work. Please try again.");
      setBusy(null);
      return;
    }
    if (result.redirected) return; // browser is navigating to Google
    setBusy(null);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-8 text-center">
          <p className="font-display text-3xl font-bold tracking-tight text-foreground">D-Void</p>
          <p className="mt-2 text-sm text-muted-foreground">
            A calm, anonymous space for students. No likes, no pressure — just people who get it.
          </p>
        </div>

        {awaitingConfirm ? (
          <div className="rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
            <div className="mx-auto grid size-12 place-items-center rounded-full bg-safety text-safety-foreground">
              <MailCheck className="size-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-lg font-semibold text-foreground">Check your email</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We sent a confirmation link to <span className="font-medium text-foreground">{email}</span>. Open it to
              step into your space.
            </p>
            <button
              type="button"
              onClick={() => {
                setAwaitingConfirm(false);
                setMode("sign-in");
              }}
              className="mt-4 text-sm font-medium text-primary hover:underline"
            >
              Back to sign in
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            {/* Mode switch */}
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-muted p-1" role="tablist">
              {(["sign-in", "sign-up"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m);
                    setError(null);
                  }}
                  className={`rounded-full py-1.5 text-sm font-medium transition-colors ${
                    mode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {m === "sign-in" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

                <div className="space-y-1.5">
                  <Label htmlFor="batch-code">
                    Institute / batch code <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="batch-code"
                    type="text"
                    autoComplete="off"
                    placeholder="Enter your institute / batch code"
                    maxLength={12}
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Got a code from your coaching? Enter it to join your batch's private space.
                  </p>
                </div>

              {error ? (
                <p role="alert" className="rounded-lg bg-muted px-3 py-2 text-sm text-foreground">
                  {error}
                </p>
              ) : null}

              <Button type="submit" className="w-full" disabled={busy !== null}>
                {busy === "email" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {mode === "sign-in" ? "Sign in" : "Create account"}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
              or
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
            </div>

            <Button type="button" variant="outline" className="w-full" onClick={handleGoogle} disabled={busy !== null}>
              {busy === "google" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Continue with Google
            </Button>
          </div>
        )}

        <section aria-labelledby="dashboard-access" className="mt-6 border-t border-border pt-5">
          <h2 id="dashboard-access" className="text-sm font-semibold text-foreground">Dashboards</h2>
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Button asChild variant="outline" className="w-full"><Link to="/mentor-dashboard"><HeartHandshake />Mentor dashboard</Link></Button>
            <Button asChild variant="outline" className="w-full"><Link to="/admin-dashboard"><Building2 />Institute admin</Link></Button>
          </div>
        </section>

        {/* Anonymity reassurance */}
        <div className="mt-6 flex items-start gap-2 rounded-xl bg-safety px-4 py-3 text-safety-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="text-xs leading-relaxed">
            Your email is only used to sign in. Inside D-Void you're always anonymous — a new name every day, never
            your real one.
          </p>
        </div>
      </div>
    </div>
  );
}
