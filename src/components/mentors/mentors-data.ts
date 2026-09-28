// Mentor data backed by Lovable Cloud. Only real, reviewed survivors appear
// here — profiles whose badge was set to "survivor" after an application was
// approved. Never seed fake people into this list.

import { supabase } from "@/integrations/supabase/client";

export type Mentor = {
  id: string;
  alias: string;
  story: string | null;
  focus: string | null;
};

export type MentorMessage = {
  id: number;
  from: "you" | "mentor";
  text: string;
};

export type MentorApplication = {
  id: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

// Verified survivors visible to every signed-in fighter.
export async function fetchMentors(): Promise<Mentor[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name")
    .eq("badge", "survivor");
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    alias: row.display_name ?? "Verified Survivor",
    story: null,
    focus: null,
  }));
}

// The current user's own mentor application, if they have one.
export async function fetchMyApplication(): Promise<MentorApplication | null> {
  const { data, error } = await supabase
    .from("mentor_applications")
    .select("id, status, created_at")
    .maybeSingle();
  if (error) throw error;
  return data ? { ...data, status: data.status as MentorApplication["status"] } : null;
}

// Submit an application to become a mentor. It stays invisible to fighters
// until a reviewer approves it.
export async function submitMentorApplication(story: string, focus: string): Promise<void> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("You need to be signed in to apply.");
  const { error } = await supabase.from("mentor_applications").insert({
    user_id: user.id,
    story,
    focus,
  });
  if (error) throw error;
}
