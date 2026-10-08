// Batch codes + institute review, backed by Lovable Cloud.
// Institute admins only ever see anonymous aggregates (min 3 students),
// applications from their own students, and AI-flagged mentor messages.
import { supabase } from "@/integrations/supabase/client";

export type MyBatch = { batchName: string; instituteName: string } | null;
export type Institute = { id: string; name: string };
export type Batch = { id: string; name: string; code: string; institute_id: string };
export type PulseRow = { mood: string | null; checkins: number; students: number; members: number };
export type Application = { id: string; story: string; focus: string; status: string; created_at: string };
export type Flag = {
  id: string;
  category: string;
  severity: string;
  reason: string;
  status: string;
  created_at: string;
  message_id: string;
  body?: string | undefined;
};

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function fetchMyBatch(): Promise<MyBatch> {
  const { data, error } = await supabase.rpc("my_batch");
  fail(error);
  const row = data?.[0];
  return row ? { batchName: row.batch_name, instituteName: row.institute_name } : null;
}

export async function joinBatch(code: string): Promise<MyBatch> {
  const { data, error } = await supabase.rpc("join_batch", { _code: code });
  fail(error);
  const row = data?.[0];
  return row ? { batchName: row.batch_name, instituteName: row.institute_name } : null;
}

export async function leaveBatch(): Promise<void> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  const { error } = await supabase.from("batch_members").delete().eq("user_id", u.user.id);
  fail(error);
}

export async function fetchMyInstitutes(): Promise<Institute[]> {
  const { data, error } = await supabase.from("institutes").select("id, name").order("created_at");
  fail(error);
  return data ?? [];
}

export async function createInstitute(name: string): Promise<void> {
  const { error } = await supabase.rpc("create_institute", { _name: name });
  fail(error);
}

export async function fetchBatches(): Promise<Batch[]> {
  const { data, error } = await supabase.from("batches").select("id, name, code, institute_id").order("created_at");
  fail(error);
  return data ?? [];
}

export async function createBatch(instituteId: string, name: string): Promise<void> {
  const { error } = await supabase.rpc("create_batch", { _institute: instituteId, _name: name });
  fail(error);
}

export async function fetchPulse(batchId: string): Promise<PulseRow[]> {
  const { data, error } = await supabase.rpc("batch_pulse", { _batch: batchId, _days: 30 });
  fail(error);
  return (data ?? []) as PulseRow[];
}

// RLS returns only applications from students in the admin's batches (plus their own, filtered out here).
export async function fetchPendingApplications(): Promise<Application[]> {
  const { data: u } = await supabase.auth.getUser();
  const { data, error } = await supabase
    .from("mentor_applications")
    .select("id, story, focus, status, created_at, user_id")
    .eq("status", "pending")
    .order("created_at");
  fail(error);
  return (data ?? []).filter((a) => a.user_id !== u.user?.id);
}

export async function reviewApplication(id: string, approve: boolean): Promise<void> {
  const { error } = await supabase.rpc("review_mentor_application", { _app: id, _approve: approve });
  fail(error);
}

export async function fetchFlags(): Promise<Flag[]> {
  const { data, error } = await supabase
    .from("message_flags")
    .select("id, category, severity, reason, status, created_at, message_id")
    .eq("status", "open")
    .order("created_at", { ascending: false });
  fail(error);
  const flags = (data ?? []) as Flag[];
  if (flags.length) {
    const { data: msgs } = await supabase
      .from("mentor_messages")
      .select("id, body")
      .in("id", flags.map((f) => f.message_id));
    const byId = new Map((msgs ?? []).map((m) => [m.id, m.body]));
    flags.forEach((f) => (f.body = byId.get(f.message_id)));
  }
  return flags;
}

export async function resolveFlag(id: string, status: "dismissed" | "actioned"): Promise<void> {
  const { error } = await supabase
    .from("message_flags")
    .update({ status, resolved_at: new Date().toISOString() })
    .eq("id", id);
  fail(error);
}
