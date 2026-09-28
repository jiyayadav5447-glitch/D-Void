// Typed local data for the mentor section.
// Replace with real mentor/chat API calls when the backend is connected.

export type Mentor = {
  id: number;
  alias: string;
  badge: "Survivor";
  story: string;
  focus: string;
  online: boolean;
};

export type MentorMessage = {
  id: number;
  from: "you" | "mentor";
  text: string;
};

// Mentors are real, verified survivors — students who made it through the same
// pressure. This list stays empty until the backend is connected; we never show
// fake people. Online status will come from real presence data.
export const MENTORS: Mentor[] = [];

export const INITIAL_MENTOR_MESSAGES: MentorMessage[] = [];
