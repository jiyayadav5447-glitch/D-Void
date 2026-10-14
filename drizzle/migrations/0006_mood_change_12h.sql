ALTER TABLE public.mood_checkins ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();
CREATE OR REPLACE FUNCTION public.mood_change_cooldown() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.mood IS DISTINCT FROM OLD.mood THEN
    IF now() - OLD.updated_at < interval '12 hours' THEN
      RAISE EXCEPTION 'You can change your mood once every 12 hours.';
    END IF;
    NEW.updated_at := now();
  ELSE
    NEW.updated_at := OLD.updated_at;
  END IF;
  NEW.user_id := OLD.user_id; NEW.day := OLD.day; NEW.created_at := OLD.created_at;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS mood_change_cooldown ON public.mood_checkins;
CREATE TRIGGER mood_change_cooldown BEFORE UPDATE ON public.mood_checkins FOR EACH ROW EXECUTE FUNCTION public.mood_change_cooldown();