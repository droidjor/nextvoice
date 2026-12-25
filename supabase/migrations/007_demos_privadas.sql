-- NextVoice 007. Solo metadatos. No ejecutar el original para ensayar.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;

DO $pre$
BEGIN
  IF to_regclass('public.voice_demos') IS NOT NULL THEN
    RAISE EXCEPTION 'voice_demos ya existe. No repetir 007.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'storage.objects'::regclass AND relrowsecurity)
     OR EXISTS (SELECT 1 FROM pg_policy WHERE polrelid = 'storage.objects'::regclass)
     OR EXISTS (SELECT 1 FROM storage.buckets b
                WHERE (b.id = 'nextvoice-demos' OR b.name = 'nextvoice-demos')
                  AND b.public IS NOT FALSE) THEN
    RAISE EXCEPTION 'Revisar el estado de Storage antes de continuar.';
  END IF;
  IF NOT has_column_privilege('authenticated','public.nv_professional_directory','experience','SELECT')
     OR has_any_column_privilege('anon','public.nv_professional_directory','SELECT') THEN
    RAISE EXCEPTION 'Revisar permisos de la vista de 006.';
  END IF;
END;
$pre$;

CREATE TABLE public.voice_demos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 100),
  duration_ms integer NOT NULL CHECK (duration_ms BETWEEN 1 AND 30000),
  size_bytes integer NOT NULL CHECK (size_bytes BETWEEN 1 AND 3145728),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','private','published','deleting')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT nv_one_demo_per_profile UNIQUE (profile_id)
);

ALTER TABLE public.voice_demos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.voice_demos FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT ON public.voice_demos TO authenticated;
GRANT SELECT, DELETE ON public.voice_demos TO service_role;
GRANT INSERT (profile_id,title,duration_ms,size_bytes), UPDATE (title,status)
  ON public.voice_demos TO service_role;

CREATE FUNCTION public.nv_check_demo_profile() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog AS $fn$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.profiles p
                 WHERE p.id = NEW.profile_id AND p.user_type = 'professional') THEN
    RAISE EXCEPTION 'Se requiere perfil profesional.' USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$fn$;
REVOKE ALL ON FUNCTION public.nv_check_demo_profile() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER nv_demo_professional BEFORE INSERT OR UPDATE OF profile_id
  ON public.voice_demos FOR EACH ROW EXECUTE FUNCTION public.nv_check_demo_profile();

CREATE POLICY nv_demo_read ON public.voice_demos FOR SELECT TO authenticated
USING (
  (SELECT auth.uid()) IS NOT NULL AND (
    profile_id = (SELECT auth.uid()) OR (
      status = 'published' AND EXISTS (
        SELECT 1 FROM public.nv_professional_directory d
        WHERE d.id = voice_demos.profile_id
      )
    )
  )
);

DO $permissions$
BEGIN
  IF has_any_column_privilege('anon','public.voice_demos','SELECT,INSERT,UPDATE')
     OR has_table_privilege('anon','public.voice_demos','DELETE')
     OR has_any_column_privilege('authenticated','public.voice_demos','INSERT,UPDATE')
     OR has_table_privilege('authenticated','public.voice_demos','DELETE')
     OR NOT has_table_privilege('authenticated','public.voice_demos','SELECT')
     OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.voice_demos'::regclass AND relrowsecurity)
  THEN RAISE EXCEPTION 'Permisos distintos a los previstos. Se cancela 007.';
  END IF;
END;
$permissions$;
NOTIFY pgrst, 'reload schema';
COMMIT;
