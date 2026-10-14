import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays, MessageCircleHeart, TrendingUp } from "lucide-react";

import { AppBottomNav } from "@/components/app-bottom-nav";
import { MOOD_OPTIONS, type MoodEntry } from "@/components/mood/mood-data";
import { currentMonth, fetchMonthMoods } from "@/components/mood/mood-api";
import { MoodCheckin } from "@/components/mood/mood-checkin";
import { StudyTracker } from "@/components/mood/study-tracker";
import { ProfileChip } from "@/components/profile-chip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/mood")({
  head: () => ({
    meta: [
      { title: "Monthly mood — D-Void" },
      { name: "description", content: "A calm monthly overview of your daily student mood check-ins." },
      { property: "og:title", content: "Monthly mood — D-Void" },
      { property: "og:description", content: "See your month of mood check-ins in one clear, private overview." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MoodPage,
});

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

function MoodPage() {
  const [notice, setNotice] = useState<string | null>(null);
  const [MONTHLY_MOOD_ENTRIES, setEntries] = useState<MoodEntry[]>([]);
  const SEPTEMBER_2026 = currentMonth();
  const reload = () => { fetchMonthMoods().then(setEntries).catch(() => setEntries([])); };
  useEffect(reload, []);
  const moodByDay = new Map(MONTHLY_MOOD_ENTRIES.map((entry) => [entry.day, entry.mood]));
  const recordedDays = MONTHLY_MOOD_ENTRIES.length;
  const positiveDays = MONTHLY_MOOD_ENTRIES.filter((entry) => ["happy", "doing-good", "moving-well"].includes(entry.mood)).length;
  const difficultDays = recordedDays - positiveDays;
  const leadingMood = MOOD_OPTIONS.map((option) => ({
    ...option,
    count: MONTHLY_MOOD_ENTRIES.filter((entry) => entry.mood === option.value).length,
  })).sort((a, b) => b.count - a.count)[0];

  return (
    <div className="min-h-screen pb-28 md:pb-10">
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
        <div className="mx-auto grid h-16 max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 md:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Button asChild variant="ghost" size="icon" className="-ml-2 shrink-0 rounded-full text-muted-foreground md:hidden">
              <a href="/" aria-label="Back to circle"><ArrowLeft /></a>
            </Button>
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
              <MessageCircleHeart className="size-4" aria-hidden="true" />
            </div>
            <span className="truncate font-display text-lg font-bold text-foreground">D-Void</span>
          </div>
          <ProfileChip />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 md:px-8 md:py-12">
        <section aria-labelledby="mood-title">
          <p className="text-sm font-semibold text-primary">Your month at a glance</p>
          <h1 id="mood-title" className="mt-1 font-display text-3xl font-bold text-foreground">Mood overview</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
            A simple record of how your days felt, without scores, streaks, or pressure.
          </p>

          <MoodCheckin onSaved={reload} />

          <Link to="/reset" className="mt-5 flex items-center justify-between rounded-xl border border-border bg-card/80 px-4 py-3 text-sm">
            <span><b className="text-foreground">Rough mock test?</b> <span className="text-muted-foreground">Take a 2-minute reset.</span></span>
            <span className="font-semibold text-primary">Reset →</span>
          </Link>


          {notice ? (
            <div className="mt-5 flex items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm text-foreground" role="status">
              <span>{notice}</span>
              <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)}>Dismiss</Button>
            </div>
          ) : null}

          <div className="mt-8 border-y border-border py-6">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 font-semibold text-foreground">
                <CalendarDays className="size-4 text-primary" aria-hidden="true" />
                {SEPTEMBER_2026.label}
              </div>
              <span className="text-xs text-muted-foreground">{recordedDays} days noted</span>
            </div>

            <div className="mt-5 grid grid-cols-7 gap-2 text-center" aria-label={`Mood calendar for ${SEPTEMBER_2026.label}`}>
              {WEEKDAYS.map((day, index) => <div key={`${day}-${index}`} className="pb-1 text-xs font-semibold text-muted-foreground">{day}</div>)}
              {Array.from({ length: SEPTEMBER_2026.firstDayOffset }).map((_, index) => <div key={`blank-${index}`} aria-hidden="true" />)}
              {Array.from({ length: SEPTEMBER_2026.days }, (_, index) => {
                const day = index + 1;
                const mood = moodByDay.get(day);
                const option = MOOD_OPTIONS.find((item) => item.value === mood);
                return (
                  <div key={day} className="flex aspect-square min-w-0 flex-col items-center justify-center gap-1 rounded-md border border-border bg-card text-xs text-foreground" aria-label={option ? `${day} ${SEPTEMBER_2026.monthName}: ${option.label}` : `${day} ${SEPTEMBER_2026.monthName}: no mood recorded`}>
                    <span>{day}</span>
                    <span className={cn("size-1.5 rounded-full", option ? option.markerClass : "bg-muted")} aria-hidden="true" />
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
              {MOOD_OPTIONS.map((option) => (
                <div key={option.value} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={cn("size-2 rounded-full", option.markerClass)} aria-hidden="true" />
                  {option.label}
                </div>
              ))}
            </div>
          </div>

          <div className="py-7">
            <div className="flex items-center gap-2 font-semibold text-foreground">
              <TrendingUp className="size-4 text-primary" aria-hidden="true" />
              Short review
            </div>
            {recordedDays === 0 ? (
              <div className="mt-4 rounded-lg bg-muted px-4 py-5">
                <p className="font-semibold text-foreground">No moods recorded this month.</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">Your overview will form naturally as you complete daily mood check-ins.</p>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-3 gap-3">
                <SummaryValue label="Most felt" value={leadingMood?.label ?? "—"} />
                <SummaryValue label="Positive days" value={String(positiveDays)} />
                <SummaryValue label="Hard days" value={String(difficultDays)} />
              </div>
            )}
          </div>

          <StudyTracker />
        </section>
      </main>

      <AppBottomNav active="mood" />
    </div>
  );
}

function SummaryValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 border-l border-border pl-3">
      <p className="truncate text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}