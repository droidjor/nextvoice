-- NextVoice 021. Piloto de un clip privado. Aplicar una sola vez tras el ensayo.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;
DO $pre$
BEGIN
  IF to_regclass('public.profile_videos') IS NOT NULL THEN
    RAISE EXCEPTION 'profile_videos ya existe. Revisar antes de continuar.';
  END IF;
  IF NOT EXISTS (SELECT FROM pg_class WHERE oid='storage.objects'::regclass AND relrowsecurity)
    OR EXISTS (SELECT FROM pg_policy WHERE polrelid='storage.objects'::regclass)
    OR EXISTS (SELECT FROM storage.buckets WHERE id='nextvoice-videos' OR name='nextvoice-videos') THEN
    RAISE EXCEPTION 'Storage ha cambiado desde 12A. Revisar antes de continuar.';
  END IF;
END;
$pre$;

CREATE TABLE public.profile_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 100 AND title ~ '[^[:space:]]'),
  duration_ms integer NOT NULL CHECK (duration_ms BETWEEN 1 AND 30000),
  size_bytes integer NOT NULL CHECK (size_bytes BETWEEN 1 AND 20971520),
  width integer NOT NULL CHECK (width BETWEEN 1 AND 1280),
  height integer NOT NULL CHECK (height BETWEEN 1 AND 1280),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','private','deleting')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT nv_video_short_side CHECK (least(width,height) <= 720),
  CONSTRAINT nv_video_pilot_one UNIQUE (profile_id)
);

ALTER TABLE public.profile_videos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.profile_videos FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.profile_videos TO authenticated;
CREATE POLICY nv_video_owner ON public.profile_videos FOR SELECT TO authenticated
  USING (profile_id = (SELECT auth.uid()) AND status = 'private');
GRANT SELECT, DELETE ON public.profile_videos TO service_role;
GRANT INSERT (profile_id,title,duration_ms,size_bytes,width,height), UPDATE (title,status)
  ON public.profile_videos TO service_role;

CREATE FUNCTION public.nv_video_professional() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog AS $fn$
BEGIN
  IF NOT EXISTS (SELECT FROM public.profiles WHERE id=NEW.profile_id AND user_type='professional') THEN
    RAISE EXCEPTION 'Se requiere perfil profesional.' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END;
$fn$;
REVOKE ALL ON FUNCTION public.nv_video_professional() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER nv_video_owner_check BEFORE INSERT OR UPDATE OF profile_id
  ON public.profile_videos FOR EACH ROW EXECUTE FUNCTION public.nv_video_professional();

DO $verify$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_class WHERE oid='public.profile_videos'::regclass AND relrowsecurity)
     OR has_any_column_privilege('anon','public.profile_videos','SELECT,INSERT,UPDATE')
     OR has_any_column_privilege('authenticated','public.profile_videos','INSERT,UPDATE')
     OR has_table_privilege('authenticated','public.profile_videos','DELETE,TRUNCATE')
     OR has_table_privilege('anon','public.profile_videos','DELETE,TRUNCATE')
     OR NOT has_table_privilege('authenticated','public.profile_videos','SELECT') THEN
    RAISE EXCEPTION 'Permisos inesperados en profile_videos';
  END IF;
END;
$verify$;
NOTIFY pgrst, 'reload schema';
COMMIT;

SELECT '021' AS migracion, relrowsecurity AS rls_activado,
  has_table_privilege('authenticated',oid,'SELECT') AS lectura_con_sesion,
  has_any_column_privilege('authenticated',oid,'INSERT,UPDATE') AS escritura_directa,
  has_any_column_privilege('anon',oid,'SELECT') AS lectura_anonima
FROM pg_class WHERE oid='public.profile_videos'::regclass;
