// Typed local data for the 24-Hour Accountability Sprint.
// Replace these with real matching/chat API calls when the backend is connected.

export type SprintGoal = {
  id: number;
  label: string;
  done: boolean;
};

export type SprintMessage = {
  id: number;
  from: "you" | "partner";
  text: string;
  time: string;
};

export type SprintPartner = {
  alias: string;
  focus: string;
  endsIn: string;
};

// No partner is matched until the student starts a search.
export const INITIAL_PARTNER: SprintPartner | null = null;

// Shared daily study-goal checklist for the sprint.
export const INITIAL_GOALS: SprintGoal[] = [
  { id: 1, label: "Revise one chapter of Physics", done: false },
  { id: 2, label: "Attempt 20 practice questions", done: false },
  { id: 3, label: "Review yesterday's mistakes", done: false },
];

export const INITIAL_MESSAGES: SprintMessage[] = [];

export const SPRINT_DURATION_HOURS = 24;
