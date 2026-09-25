export const POST_TAGS = ["All", "Mock Fails", "Need Advice", "Burnout", "Small Wins"] as const;

export type PostTag = Exclude<(typeof POST_TAGS)[number], "All">;

export type FeedPost = {
  id: number;
  alias: string;
  time: string;
  tag: PostTag;
  excerpt: string;
  story?: string;
  hugs: number;
  mentorReply?: {
    name: string;
    role: string;
    message: string;
  };
};

export const INITIAL_POSTS: FeedPost[] = [
  {
    id: 1,
    alias: "Quiet Comet",
    time: "12 min ago",
    tag: "Mock Fails",
    excerpt: "Scored lower than my last three mocks and it feels like all that work disappeared overnight.",
    story:
      "I know one score cannot define the preparation, but it is hard not to spiral when the exam is this close. Taking tonight off and trying the error log again tomorrow.",
    hugs: 18,
    mentorReply: {
      name: "Mentor Asha",
      role: "Verified mentor",
      message:
        "A difficult mock is useful data, not a verdict. Sort mistakes into concept, recall, and time pressure—then choose only one category to work on tomorrow.",
    },
  },
  {
    id: 2,
    alias: "Blue Pebble",
    time: "28 min ago",
    tag: "Need Advice",
    excerpt: "How do you restart after losing an entire week to anxiety? My timetable now feels impossible.",
    story:
      "Every time I look at the backlog I make another plan instead of beginning. I would really appreciate a small first step from someone who has been here.",
    hugs: 31,
    mentorReply: {
      name: "Mentor Kabir",
      role: "Verified mentor",
      message:
        "Do not repay the lost week today. Pick one 25-minute task that makes tomorrow easier, finish it, and stop planning after that.",
    },
  },
  {
    id: 3,
    alias: "Paper Kite",
    time: "1 hr ago",
    tag: "Small Wins",
    excerpt: "Finished the chapter I had avoided for a month. It took three quiet sessions, but it is finally done.",
    hugs: 42,
  },
  {
    id: 4,
    alias: "Soft Rain",
    time: "2 hrs ago",
    tag: "Burnout",
    excerpt: "I can sit at my desk, but nothing stays in my head. Rest makes me feel guilty and studying feels pointless.",
    story:
      "I have been preparing without a proper day off for weeks. Sharing this because I suspect I am not the only one confusing exhaustion with laziness.",
    hugs: 26,
    mentorReply: {
      name: "Mentor Meera",
      role: "Verified mentor",
      message:
        "Rest is part of the preparation cycle, not time stolen from it. Try a genuine evening off, sleep, and reassess your capacity in the morning.",
    },
  },
  {
    id: 5,
    alias: "North Star",
    time: "3 hrs ago",
    tag: "Need Advice",
    excerpt: "My family keeps comparing my pace with friends. What can I say without turning it into an argument?",
    hugs: 15,
  },
  {
    id: 6,
    alias: "Green Window",
    time: "4 hrs ago",
    tag: "Small Wins",
    excerpt: "Did a slow revision instead of chasing a perfect ten-hour day. I remember more, and I still have energy.",
    hugs: 37,
  },
];
