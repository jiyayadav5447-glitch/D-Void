import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Building2, Eye, EyeOff, HeartHandshake, Loader2, MailCheck, Moon, ShieldCheck } from "lucide-react";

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
  const [showPassword, setShowPassword] = useState(false);
  // Support-role intent picked below the form; after sign-in we open that
  // dashboard, where the register / verification form lives.
  const [intent, setIntent] = useState<"mentor" | "admin" | null>(null);

  // Already signed in (or returning from Google) → go straight to the app.
  useEffect(() => {
    const goNext = () => {
      const want = window.localStorage.getItem("dvoid-dashboard-intent");
      window.localStorage.removeItem("dvoid-dashboard-intent");
      if (want === "mentor") return navigate({ to: "/mentor-dashboard", replace: true });
      if (want === "admin") return navigate({ to: "/admin-dashboard", replace: true });
      return navigate({ to: "/", replace: true });
    };
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) void goNext();
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN") {
        void joinPendingBatch().finally(() => void goNext());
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
    <div className="flex min-h-screen flex-col items-center bg-background/70 px-6 py-8 sm:py-12">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="mb-7">
          <div className="mb-7 flex items-center gap-2.5">
            <div className="grid size-10 place-items-center rounded-lg bg-primary text-primary-foreground"><Moon className="size-5" aria-hidden="true" /></div>
            <span className="font-display text-xl font-bold text-foreground">D-Void</span>
            <span className="ml-auto text-xs text-muted-foreground">A little breathing room.</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-foreground">{mode === "sign-in" ? "Your space. Your pace." : "You belong here."}</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {mode === "sign-in" ? "Good days, tough mocks, fresh starts. You don’t have to figure it all out alone." : "A fresh start, with people who understand the journey."}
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
            <Button
              variant="link"
              type="button"
              onClick={() => {
                setAwaitingConfirm(false);
                setMode("sign-in");
              }}
              className="mt-4 text-sm font-medium text-primary hover:underline"
            >
              Back to sign in
            </Button>
          </div>
        ) : (
          <div>
            {/* Mode switch */}
            <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="tablist" aria-label="Account access">
              {(["sign-in", "sign-up"] as const).map((m) => (
                <Button
                  variant="ghost"
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m);
                    setError(null);
                  }}
                  className={`h-10 rounded-md text-sm font-medium transition-colors ${
                    mode === m ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"
                  }`}
                >
                  {m === "sign-in" ? "Sign in" : "Create account"}
                </Button>
              ))}
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  className="h-11 bg-card shadow-none"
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
                <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="h-11 bg-card pr-12 shadow-none"
                  required
                  minLength={6}
                  autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button type="button" variant="ghost" size="icon" className="absolute right-1 top-1 h-9 w-9 text-muted-foreground" aria-label={showPassword ? "Hide password" : "Show password"} title={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff /> : <Eye />}</Button>
                </div>
              </div>

                <div className="space-y-2 border-y border-border py-4">
                  <Label htmlFor="batch-code" className="flex items-center gap-2">
                    <Building2 className="size-4 text-primary" aria-hidden="true" />
                    Institute / batch code <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="batch-code"
                    className="h-11 bg-card font-mono shadow-none"
                    type="text"
                    autoComplete="off"
                    placeholder="Enter your institute / batch code"
                    maxLength={12}
                    value={batchCode}
                    onChange={(e) => setBatchCode(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    From your coaching institute. No code? You’re welcome anyway.
                  </p>
                </div>

              {error ? (
                <p role="alert" className="rounded-lg bg-muted px-3 py-2 text-sm text-foreground">
                  {error}
                </p>
              ) : null}

              <Button type="submit" className="h-11 w-full shadow-none" disabled={busy !== null}>
                {busy === "email" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
                {mode === "sign-in" ? "Sign in" : "Create account"}
              </Button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
              or
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
            </div>

            <Button type="button" variant="outline" className="h-11 w-full bg-card shadow-none" onClick={handleGoogle} disabled={busy !== null}>
              {busy === "google" ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
              Continue with Google
            </Button>
          </div>
        )}

        <section aria-labelledby="dashboard-access" className="mt-7 border-t border-border pt-5">
          <div className="flex items-center justify-between"><h2 id="dashboard-access" className="text-xs font-semibold text-muted-foreground">Here to support students?</h2></div>
          <div className="mt-2 divide-y divide-border">
            {([
              { k: "mentor" as const, icon: <HeartHandshake className="text-mentor" />, t: "Request mentor verification", d: "A survivor today. Someone’s support tomorrow." },
              { k: "admin" as const, icon: <Building2 className="text-primary" />, t: "Register your institute", d: "Your batches. Their wellbeing." },
            ]).map((o) => (
              <Button key={o.k} type="button" variant="ghost" aria-pressed={intent === o.k} onClick={() => { const v = intent === o.k ? null : o.k; setIntent(v); if (v) window.localStorage.setItem("dvoid-dashboard-intent", v); else window.localStorage.removeItem("dvoid-dashboard-intent"); }} className={`h-auto w-full justify-start whitespace-normal px-2 py-3 ${intent === o.k ? "bg-muted" : "hover:bg-transparent"}`}>
                {o.icon}<span className="ml-2 flex-1 text-left"><span className="block text-sm">{o.t}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">{o.d}</span></span><ArrowUpRight className="text-muted-foreground" />
              </Button>
            ))}
          </div>
          {intent ? <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-xs text-foreground">Sign in or create your account above — the {intent === "mentor" ? "mentor verification" : "institute registration"} form opens right after.</p> : null}
        </section>

        {/* Anonymity reassurance */}
        <div className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-muted-foreground">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p className="text-xs leading-relaxed">
            Your email stays private. A new name every day — always you, never your real identity.
          </p>
        </div>
      </div>
    </div>
  );
}
