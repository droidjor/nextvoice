-- 13C3. Solicitudes de publicación. Ningún permiso de lectura comunitaria.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
DO $pre$
BEGIN
 IF NOT EXISTS (SELECT FROM storage.buckets WHERE id='nextvoice-borradores' AND public IS FALSE)
 OR EXISTS (SELECT FROM pg_policy WHERE polrelid='storage.objects'::regclass)
 OR NOT EXISTS (SELECT FROM pg_class WHERE oid='public.challenge_drafts'::regclass AND relrowsecurity)
 THEN RAISE EXCEPTION 'Revisar el almacenamiento privado de 13C2'; END IF;
END;
$pre$;
-- Una revisión identifica inequívocamente una cuenta y un reto en 027.
CREATE TABLE public.challenge_entries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 revision uuid NOT NULL UNIQUE REFERENCES public.challenge_drafts(revision)
   ON UPDATE RESTRICT ON DELETE RESTRICT,
 signature text NOT NULL CHECK(signature IN ('anonymous','username')),
 alias_snapshot text,
 submitted_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 state text NOT NULL DEFAULT 'pending' CHECK(state='pending'),
 CONSTRAINT nv_entry_signature CHECK(
   (signature='anonymous' AND alias_snapshot IS NULL) OR
   (signature='username' AND alias_snapshot IS NOT NULL AND btrim(alias_snapshot)<>''))
);
ALTER TABLE public.challenge_entries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.challenge_entries FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,DELETE ON public.challenge_entries TO service_role;
GRANT INSERT(revision,signature,alias_snapshot) ON public.challenge_entries TO service_role;
DO $check$
BEGIN
 IF has_any_column_privilege('authenticated','public.challenge_entries','SELECT,INSERT,UPDATE')
 OR has_table_privilege('authenticated','public.challenge_entries','DELETE')
 OR has_any_column_privilege('anon','public.challenge_entries','SELECT,INSERT,UPDATE')
 OR has_table_privilege('anon','public.challenge_entries','DELETE')
 OR has_column_privilege('service_role','public.challenge_entries','state','UPDATE')
 THEN RAISE EXCEPTION 'Revisar permisos de envíos'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '028' AS migracion, relrowsecurity AS rls_activado,
 has_column_privilege('service_role',oid,'revision','INSERT') AS servidor,
 has_any_column_privilege('authenticated',oid,'SELECT,INSERT,UPDATE') AS acceso_directo,
 has_any_column_privilege('anon',oid,'SELECT') AS anonimo,
 (SELECT count(*) FROM public.challenge_entries) AS envios
FROM pg_class WHERE oid='public.challenge_entries'::regclass;
