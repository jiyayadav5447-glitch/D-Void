// Mood check-ins and study tracking, persisted per account in Lovable Cloud.
import { supabase } from "@/integrations/supabase/client";
import type { MoodEntry, MoodValue } from "./mood-data";

async function uid() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("You need to be signed in.");
  return data.user.id;
}

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function currentMonth(now = new Date()) {
  const y = now.getFullYear();
  const m = now.getMonth();
  return {
    label: now.toLocaleString("en", { month: "long", year: "numeric" }),
    monthName: now.toLocaleString("en", { month: "long" }),
    days: new Date(y, m + 1, 0).getDate(),
    firstDayOffset: new Date(y, m, 1).getDay(),
    start: iso(new Date(y, m, 1)),
    end: iso(new Date(y, m + 1, 0)),
    today: iso(now),
  };
}

export async function fetchMonthMoods(): Promise<MoodEntry[]> {
  const { start, end } = currentMonth();
  const { data, error } = await supabase.from("mood_checkins").select("day, mood").gte("day", start).lte("day", end);
  if (error) throw error;
  return (data ?? []).map((r) => ({ day: Number(r.day.slice(8, 10)), mood: r.mood as MoodValue }));
}

export const MOOD_COOLDOWN_MS = 12 * 60 * 60 * 1000;

/** Today's check-in plus when it can next be changed (12-hour cooldown, enforced by the backend too). */
export async function fetchTodayMood(): Promise<{ mood: MoodValue; nextChangeAt: number } | null> {
  const { data, error } = await supabase
    .from("mood_checkins")
    .select("mood, updated_at")
    .eq("day", currentMonth().today)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return { mood: data.mood as MoodValue, nextChangeAt: new Date(data.updated_at).getTime() + MOOD_COOLDOWN_MS };
}

export async function saveTodayMood(mood: MoodValue) {
  const user_id = await uid();
  const { error } = await supabase
    .from("mood_checkins")
    .upsert({ user_id, mood, day: currentMonth().today }, { onConflict: "user_id,day" });
  if (error) throw new Error(error.message.includes("12 hours") ? "You can change your mood once every 12 hours." : error.message);
}

export type SyllabusItem = { id: string; title: string; done: boolean };

export async function fetchStudy() {
  const { start, end, today } = currentMonth();
  const [sessions, items] = await Promise.all([
    supabase.from("study_sessions").select("day, minutes").gte("day", start).lte("day", end),
    supabase.from("syllabus_items").select("id, title, done").order("created_at"),
  ]);
  if (sessions.error) throw sessions.error;
  if (items.error) throw items.error;
  const rows = sessions.data ?? [];
  return {
    todayMinutes: rows.filter((r) => r.day === today).reduce((a, r) => a + r.minutes, 0),
    monthMinutes: rows.reduce((a, r) => a + r.minutes, 0),
    items: (items.data ?? []) as SyllabusItem[],
  };
}

export async function logStudy(minutes: number) {
  const user_id = await uid();
  const { error } = await supabase.from("study_sessions").insert({ user_id, minutes, day: currentMonth().today });
  if (error) throw error;
}

export async function addSyllabusItem(title: string) {
  const user_id = await uid();
  const { error } = await supabase.from("syllabus_items").insert({ user_id, title });
  if (error) throw error;
}

export async function toggleSyllabusItem(id: string, done: boolean) {
  const { error } = await supabase.from("syllabus_items").update({ done }).eq("id", id);
  if (error) throw error;
}

export async function removeSyllabusItem(id: string) {
  const { error } = await supabase.from("syllabus_items").delete().eq("id", id);
  if (error) throw error;
}
