// Daily mood check-in card: one tap logs today; a change is allowed once every 12 hours.
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";

import { MOOD_OPTIONS, type MoodValue } from "./mood-data";
import { fetchTodayMood, saveTodayMood } from "./mood-api";
import { cn } from "@/lib/utils";

export function MoodCheckin({ onSaved }: { onSaved: () => void }) {
  const [today, setToday] = useState<{ mood: MoodValue; nextChangeAt: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const load = () => fetchTodayMood().then(setToday).catch((e) => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); const t = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(t); }, []);

  const locked = !!today && now < today.nextChangeAt;
  const waitMs = today ? today.nextChangeAt - now : 0;
  const waitLabel = `${Math.floor(waitMs / 3_600_000)}h ${Math.ceil((waitMs % 3_600_000) / 60_000)}m`;

  async function pick(mood: MoodValue) {
    if (locked || busy || mood === today?.mood) return;
    setBusy(true); setError(null);
    try { await saveTodayMood(mood); await load(); onSaved(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <div className="mt-6 rounded-xl border border-border bg-card/80 p-4">
      <p className="font-semibold text-foreground">How are you feeling today?</p>
      <p className="mt-1 text-xs text-muted-foreground">
        {loading ? "Loading…" : !today ? "Tap one. You can change it once every 12 hours."
          : locked ? `Today: ${MOOD_OPTIONS.find((o) => o.value === today.mood)?.label} · you can change it in ${waitLabel}`
          : `Today: ${MOOD_OPTIONS.find((o) => o.value === today.mood)?.label} · tap to change`}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {MOOD_OPTIONS.map((o) => {
          const selected = today?.mood === o.value;
          return (
            <button key={o.value} type="button" disabled={loading || busy || (locked && !selected)} onClick={() => pick(o.value)}
              aria-pressed={selected}
              className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors disabled:opacity-50",
                selected ? "border-primary bg-primary/10 font-semibold text-foreground" : "border-border text-muted-foreground hover:bg-muted")}>
              <span className={cn("size-2 rounded-full", o.markerClass)} aria-hidden="true" />
              {o.label}
              {locked && selected ? <Lock className="size-3" aria-hidden="true" /> : null}
            </button>
          );
        })}
      </div>
      {error ? <p className="mt-2 text-xs text-destructive" role="alert">{error}</p> : null}
    </div>
  );
}
