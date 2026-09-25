export const MOOD_OPTIONS = [
  { value: "happy", label: "Happy", markerClass: "bg-mood-happy" },
  { value: "sad", label: "Sad", markerClass: "bg-mood-sad" },
  { value: "frustrated", label: "Frustrated", markerClass: "bg-mood-frustrated" },
  { value: "doing-good", label: "Doing good", markerClass: "bg-mood-good" },
  { value: "moving-well", label: "Moving well", markerClass: "bg-mood-moving" },
] as const;

export type MoodValue = (typeof MOOD_OPTIONS)[number]["value"];

export type MoodEntry = {
  day: number;
  mood: MoodValue;
};

// Daily check-ins will populate this collection when the mood check-in flow is connected.
export const MONTHLY_MOOD_ENTRIES: MoodEntry[] = [];

export const SEPTEMBER_2026 = {
  label: "September 2026",
  days: 30,
  firstDayOffset: 2,
};