-- 13C2. Instalar una sola vez, después del ensayo. El bucket se crea por separado.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
DO $pre$
BEGIN
 IF NOT EXISTS (SELECT FROM pg_class WHERE oid='storage.objects'::regclass AND relrowsecurity)
 OR EXISTS (SELECT FROM pg_policy WHERE polrelid='storage.objects'::regclass)
 OR EXISTS (SELECT FROM storage.buckets WHERE id='nextvoice-borradores' OR name='nextvoice-borradores')
 THEN RAISE EXCEPTION 'Revisar Storage antes de instalar 027'; END IF;
END;
$pre$;
CREATE TABLE public.challenge_drafts (
 profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
 challenge text NOT NULL CHECK(challenge='el-quinto-eco'),
 revision uuid NOT NULL UNIQUE,
 kind text NOT NULL CHECK(kind IN ('audio','video')),
 duration_ms integer NOT NULL CHECK(duration_ms BETWEEN 1 AND 30000),
 size_bytes integer NOT NULL CHECK(size_bytes BETWEEN 1 AND
   (CASE WHEN kind='audio' THEN 3145728 ELSE 20971520 END)),
 PRIMARY KEY(profile_id,challenge)
);
ALTER TABLE public.challenge_drafts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.challenge_drafts FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT,DELETE ON public.challenge_drafts TO service_role;
GRANT UPDATE(revision,kind,duration_ms,size_bytes) ON public.challenge_drafts TO service_role;
DO $check$
BEGIN
 IF has_any_column_privilege('authenticated','public.challenge_drafts','SELECT,INSERT,UPDATE')
 OR has_table_privilege('authenticated','public.challenge_drafts','DELETE')
 OR has_any_column_privilege('anon','public.challenge_drafts','SELECT,INSERT,UPDATE')
 OR has_table_privilege('anon','public.challenge_drafts','DELETE')
 THEN RAISE EXCEPTION 'Revisar permisos de borradores'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '027' AS migracion, relrowsecurity AS rls_activado,
 has_table_privilege('service_role',oid,'INSERT') AS servidor,
 has_any_column_privilege('authenticated',oid,'SELECT,INSERT,UPDATE') AS acceso_directo,
 has_any_column_privilege('anon',oid,'SELECT') AS anonimo,
 (SELECT count(*) FROM public.challenge_drafts) AS borradores
FROM pg_class WHERE oid='public.challenge_drafts'::regclass;
