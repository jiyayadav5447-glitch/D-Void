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

// Mentors are survivors — students who made it through the same pressure.
export const MENTORS: Mentor[] = [
  {
    id: 1,
    alias: "Asha",
    badge: "Survivor",
    story: "Failed two mock seasons, then cleared her exam on the third attempt.",
    focus: "Exam anxiety & comebacks",
    online: true,
  },
  {
    id: 2,
    alias: "Kabir",
    badge: "Survivor",
    story: "Studied through burnout and now mentors first-generation aspirants.",
    focus: "Burnout & routines",
    online: true,
  },
  {
    id: 3,
    alias: "Meera",
    badge: "Survivor",
    story: "Balanced a job and prep for two years before making it.",
    focus: "Time pressure & self-doubt",
    online: false,
  },
];

export const INITIAL_MENTOR_MESSAGES: MentorMessage[] = [];
