CREATE TABLE public.institutes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.institute_admins (
  institute_id uuid NOT NULL REFERENCES public.institutes(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (institute_id, user_id)
);
CREATE TABLE public.batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institute_id uuid NOT NULL REFERENCES public.institutes(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.batch_members (
  user_id uuid PRIMARY KEY,
  batch_id uuid NOT NULL REFERENCES public.batches(id) ON DELETE CASCADE,
  joined_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.mood_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  mood text NOT NULL CHECK (mood IN ('happy','sad','frustrated','doing-good','moving-well')),
  day date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, day)
);
CREATE TABLE public.message_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message_id uuid NOT NULL UNIQUE REFERENCES public.mentor_messages(id) ON DELETE CASCADE,
  conversation_id uuid NOT NULL,
  mentor_id uuid NOT NULL,
  category text NOT NULL,
  severity text NOT NULL DEFAULT 'medium',
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

GRANT SELECT ON public.institutes, public.institute_admins, public.batches TO authenticated;
GRANT SELECT, DELETE ON public.batch_members TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.mood_checkins TO authenticated;
GRANT SELECT, UPDATE ON public.message_flags TO authenticated;
GRANT ALL ON public.institutes, public.institute_admins, public.batches, public.batch_members, public.mood_checkins, public.message_flags TO service_role;

ALTER TABLE public.institutes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.institute_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.batch_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mood_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_flags ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_institute_admin(_inst uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.institute_admins WHERE institute_id = _inst AND user_id = _user)
$$;

CREATE OR REPLACE FUNCTION public.is_admin_of_user(_admin uuid, _target uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.batch_members m
    JOIN public.batches b ON b.id = m.batch_id
    JOIN public.institute_admins a ON a.institute_id = b.institute_id
    WHERE m.user_id = _target AND a.user_id = _admin)
$$;

CREATE OR REPLACE FUNCTION public.can_review_conversation(_conv uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.mentor_conversations c WHERE c.id = _conv
    AND (public.is_admin_of_user(_user, c.fighter_id) OR public.is_admin_of_user(_user, c.mentor_id)))
$$;

CREATE POLICY "Admins read their institutes" ON public.institutes FOR SELECT TO authenticated
  USING (public.is_institute_admin(id, auth.uid()));
CREATE POLICY "Admins read own admin rows" ON public.institute_admins FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Admins read their batches" ON public.batches FOR SELECT TO authenticated
  USING (public.is_institute_admin(institute_id, auth.uid()));
CREATE POLICY "Students read own membership" ON public.batch_members FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Students leave their batch" ON public.batch_members FOR DELETE TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Users read own moods" ON public.mood_checkins FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users add own moods" ON public.mood_checkins FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users update own moods" ON public.mood_checkins FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Institute admins read flags" ON public.message_flags FOR SELECT TO authenticated
  USING (public.can_review_conversation(conversation_id, auth.uid()));
CREATE POLICY "Institute admins resolve flags" ON public.message_flags FOR UPDATE TO authenticated
  USING (public.can_review_conversation(conversation_id, auth.uid()))
  WITH CHECK (public.can_review_conversation(conversation_id, auth.uid()));

CREATE POLICY "Institute admins read flagged messages" ON public.mentor_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.message_flags f WHERE f.message_id = mentor_messages.id)
    AND public.can_review_conversation(conversation_id, auth.uid()));
CREATE POLICY "Institute admins read member applications" ON public.mentor_applications FOR SELECT TO authenticated
  USING (public.is_admin_of_user(auth.uid(), user_id));

CREATE OR REPLACE FUNCTION public.create_institute(_name text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  IF length(trim(_name)) < 2 THEN RAISE EXCEPTION 'Institute name is too short'; END IF;
  INSERT INTO public.institutes (name, created_by) VALUES (trim(_name), auth.uid()) RETURNING id INTO _id;
  INSERT INTO public.institute_admins (institute_id, user_id) VALUES (_id, auth.uid());
  RETURN _id;
END $$;

CREATE OR REPLACE FUNCTION public.create_batch(_institute uuid, _name text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _code text;
BEGIN
  IF NOT public.is_institute_admin(_institute, auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF length(trim(_name)) < 1 THEN RAISE EXCEPTION 'Batch name is required'; END IF;
  LOOP
    _code := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.batches WHERE code = _code);
  END LOOP;
  INSERT INTO public.batches (institute_id, name, code) VALUES (_institute, trim(_name), _code);
  RETURN _code;
END $$;

CREATE OR REPLACE FUNCTION public.join_batch(_code text)
RETURNS TABLE(batch_name text, institute_name text) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _batch uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  SELECT id INTO _batch FROM public.batches WHERE code = upper(trim(_code));
  IF _batch IS NULL THEN RAISE EXCEPTION 'That batch code does not exist'; END IF;
  INSERT INTO public.batch_members (user_id, batch_id) VALUES (auth.uid(), _batch)
    ON CONFLICT (user_id) DO UPDATE SET batch_id = EXCLUDED.batch_id, joined_at = now();
  RETURN QUERY SELECT b.name, i.name FROM public.batches b JOIN public.institutes i ON i.id = b.institute_id WHERE b.id = _batch;
END $$;

CREATE OR REPLACE FUNCTION public.my_batch()
RETURNS TABLE(batch_name text, institute_name text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT b.name, i.name FROM public.batch_members m
  JOIN public.batches b ON b.id = m.batch_id JOIN public.institutes i ON i.id = b.institute_id
  WHERE m.user_id = auth.uid()
$$;

-- Anonymous pulse: only shown when at least 3 different students checked in.
CREATE OR REPLACE FUNCTION public.batch_pulse(_batch uuid, _days integer DEFAULT 30)
RETURNS TABLE(mood text, checkins integer, students integer, members integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE _inst uuid; _students int; _members int;
BEGIN
  SELECT institute_id INTO _inst FROM public.batches WHERE id = _batch;
  IF _inst IS NULL OR NOT public.is_institute_admin(_inst, auth.uid()) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  SELECT count(*) INTO _members FROM public.batch_members WHERE batch_id = _batch;
  SELECT count(DISTINCT c.user_id) INTO _students FROM public.mood_checkins c
    JOIN public.batch_members m ON m.user_id = c.user_id
    WHERE m.batch_id = _batch AND c.day > current_date - _days;
  IF _students < 3 THEN
    RETURN QUERY SELECT NULL::text, 0, _students, _members;
    RETURN;
  END IF;
  RETURN QUERY SELECT c.mood, count(*)::int, _students, _members FROM public.mood_checkins c
    JOIN public.batch_members m ON m.user_id = c.user_id
    WHERE m.batch_id = _batch AND c.day > current_date - _days
    GROUP BY c.mood;
END $$;

CREATE OR REPLACE FUNCTION public.protect_profile_badge()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.badge IS DISTINCT FROM OLD.badge AND coalesce(auth.role(), '') = 'authenticated'
     AND coalesce(current_setting('app.badge_override', true), '') <> 'on' THEN
    NEW.badge := OLD.badge;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.review_mentor_application(_app uuid, _approve boolean)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _applicant uuid;
BEGIN
  SELECT user_id INTO _applicant FROM public.mentor_applications WHERE id = _app;
  IF _applicant IS NULL OR NOT public.is_admin_of_user(auth.uid(), _applicant) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  IF _applicant = auth.uid() THEN RAISE EXCEPTION 'You cannot review your own application'; END IF;
  UPDATE public.mentor_applications SET status = CASE WHEN _approve THEN 'approved' ELSE 'rejected' END, reviewed_at = now() WHERE id = _app;
  IF _approve THEN
    PERFORM set_config('app.badge_override', 'on', true);
    UPDATE public.profiles SET badge = 'survivor', updated_at = now() WHERE id = _applicant;
    PERFORM set_config('app.badge_override', 'off', true);
  END IF;
END $$;

REVOKE EXECUTE ON FUNCTION public.create_institute(text), public.create_batch(uuid, text), public.join_batch(text), public.my_batch(), public.batch_pulse(uuid, integer), public.review_mentor_application(uuid, boolean) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.create_institute(text), public.create_batch(uuid, text), public.join_batch(text), public.my_batch(), public.batch_pulse(uuid, integer), public.review_mentor_application(uuid, boolean) TO authenticated;