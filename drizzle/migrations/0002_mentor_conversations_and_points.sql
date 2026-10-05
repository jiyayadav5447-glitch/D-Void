CREATE TABLE public.mentor_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  fighter_id uuid NOT NULL,
  mentor_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_message_at timestamptz NOT NULL DEFAULT now(),
  review_status text NOT NULL DEFAULT 'unreviewed' CHECK (review_status IN ('unreviewed','reviewed')),
  points_awarded integer NOT NULL DEFAULT 0,
  reviewed_at timestamptz,
  UNIQUE (fighter_id, mentor_id)
);
GRANT SELECT, INSERT ON public.mentor_conversations TO authenticated;
GRANT ALL ON public.mentor_conversations TO service_role;
ALTER TABLE public.mentor_conversations ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.mentor_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.mentor_conversations(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX mentor_messages_conv_idx ON public.mentor_messages(conversation_id, created_at);
GRANT SELECT, INSERT ON public.mentor_messages TO authenticated;
GRANT ALL ON public.mentor_messages TO service_role;
ALTER TABLE public.mentor_messages ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_survivor(_user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = _user AND badge = 'survivor')
$$;

CREATE OR REPLACE FUNCTION public.is_conversation_participant(_conv uuid, _user uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.mentor_conversations WHERE id = _conv AND (fighter_id = _user OR mentor_id = _user))
$$;

CREATE POLICY "Participants read conversations" ON public.mentor_conversations
  FOR SELECT TO authenticated USING (auth.uid() = fighter_id OR auth.uid() = mentor_id);
CREATE POLICY "Fighters start conversations with survivors" ON public.mentor_conversations
  FOR INSERT TO authenticated WITH CHECK (
    auth.uid() = fighter_id AND fighter_id <> mentor_id AND public.is_survivor(mentor_id)
    AND review_status = 'unreviewed' AND points_awarded = 0
  );

CREATE POLICY "Participants read messages" ON public.mentor_messages
  FOR SELECT TO authenticated USING (public.is_conversation_participant(conversation_id, auth.uid()));
CREATE POLICY "Participants send messages" ON public.mentor_messages
  FOR INSERT TO authenticated WITH CHECK (
    sender_id = auth.uid() AND public.is_conversation_participant(conversation_id, auth.uid())
  );

CREATE OR REPLACE FUNCTION public.touch_conversation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.mentor_conversations SET last_message_at = NEW.created_at WHERE id = NEW.conversation_id;
  RETURN NEW;
END $$;
CREATE TRIGGER mentor_messages_touch AFTER INSERT ON public.mentor_messages
  FOR EACH ROW EXECUTE FUNCTION public.touch_conversation();

CREATE OR REPLACE FUNCTION public.mentor_stats(_mentor uuid)
RETURNS TABLE(people_helped integer, points integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT
    (SELECT count(DISTINCT c.fighter_id)::int FROM public.mentor_conversations c
      WHERE c.mentor_id = _mentor AND EXISTS (SELECT 1 FROM public.mentor_messages m WHERE m.conversation_id = c.id AND m.sender_id = _mentor)),
    COALESCE((SELECT sum(points_awarded)::int FROM public.mentor_conversations WHERE mentor_id = _mentor), 0)
$$;
GRANT EXECUTE ON FUNCTION public.mentor_stats(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.protect_profile_badge()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.badge IS DISTINCT FROM OLD.badge AND coalesce(auth.role(), '') = 'authenticated' THEN
    NEW.badge := OLD.badge;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS profiles_protect_badge ON public.profiles;
CREATE TRIGGER profiles_protect_badge BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_badge();