CREATE TABLE public.playbooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id uuid NOT NULL,
  phase text NOT NULL,
  title text NOT NULL CHECK (char_length(title) BETWEEN 4 AND 120),
  body text NOT NULL CHECK (char_length(body) BETWEEN 20 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.playbooks TO authenticated;
GRANT ALL ON public.playbooks TO service_role;
ALTER TABLE public.playbooks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read playbooks" ON public.playbooks FOR SELECT TO authenticated USING (true);
CREATE POLICY "Survivors write playbooks" ON public.playbooks FOR INSERT TO authenticated WITH CHECK (author_id = auth.uid() AND public.is_survivor(auth.uid()));
CREATE POLICY "Authors delete own playbooks" ON public.playbooks FOR DELETE TO authenticated USING (author_id = auth.uid());

-- Days in the last N where >= half of check-ins (from >=3 students) were sad/frustrated.
CREATE OR REPLACE FUNCTION public.batch_burnout(_batch uuid, _days integer DEFAULT 7)
RETURNS TABLE(day date, hard integer, total integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE _inst uuid;
BEGIN
  SELECT institute_id INTO _inst FROM public.batches WHERE id = _batch;
  IF _inst IS NULL OR NOT public.is_institute_admin(_inst, auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  RETURN QUERY
    SELECT c.day,
      count(*) FILTER (WHERE c.mood IN ('sad','frustrated'))::int,
      count(*)::int
    FROM public.mood_checkins c JOIN public.batch_members m ON m.user_id = c.user_id
    WHERE m.batch_id = _batch AND c.day > current_date - _days
    GROUP BY c.day
    HAVING count(DISTINCT c.user_id) >= 3
    ORDER BY c.day;
END $$;
REVOKE EXECUTE ON FUNCTION public.batch_burnout(uuid, integer) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.batch_burnout(uuid, integer) TO authenticated;