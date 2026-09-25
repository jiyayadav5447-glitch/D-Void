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

export const INITIAL_POSTS: FeedPost[] = [];
