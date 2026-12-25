-- 10A. Ejecutar una sola vez. No crea conversaciones ni cambia allow_messages.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;
ALTER TABLE public.profiles
  ADD COLUMN contact_preference text NOT NULL DEFAULT 'standard'
  CONSTRAINT nv_contact_preference CHECK (contact_preference IN ('standard','request','professionals'));
GRANT UPDATE (contact_preference) ON public.profiles TO authenticated;

DO $check$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.profiles'::regclass AND relrowsecurity)
    OR NOT EXISTS (SELECT 1 FROM pg_policy WHERE polrelid='public.profiles'::regclass AND polname='nv_read_self')
    OR NOT EXISTS (SELECT 1 FROM pg_policy WHERE polrelid='public.profiles'::regclass AND polname='nv_edit_self')
    OR has_column_privilege('anon','public.profiles','contact_preference','SELECT')
    OR has_column_privilege('anon','public.profiles','contact_preference','UPDATE')
    OR has_column_privilege('authenticated','public.profiles','user_type','UPDATE')
    OR NOT has_column_privilege('authenticated','public.profiles','contact_preference','SELECT')
    OR NOT has_column_privilege('authenticated','public.profiles','contact_preference','UPDATE')
    OR EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='public.nv_professional_directory'::regclass
      AND NOT attisdropped AND attname IN ('allow_messages','contact_preference'))
  THEN RAISE EXCEPTION 'Revisar privacidad de perfiles y directorio antes de aplicar 012.'; END IF;
END;
$check$;

NOTIFY pgrst, 'reload schema';
COMMIT;

SELECT '012' AS migracion, relrowsecurity AS rls_activado,
  has_column_privilege('authenticated',oid,'contact_preference','UPDATE') AS editar_preferencia,
  has_column_privilege('anon',oid,'contact_preference','SELECT') AS lectura_anonima,
  has_column_privilege('authenticated',oid,'user_type','UPDATE') AS cambiar_tipo
FROM pg_class WHERE oid='public.profiles'::regclass;
