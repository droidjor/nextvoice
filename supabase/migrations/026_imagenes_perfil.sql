-- 12C. Solo dos recortes WebP por persona. No se toca avatar_url.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
CREATE TABLE public.profile_pictures (
 profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('avatar','cover')),
 webp text NOT NULL CHECK(
   octet_length(webp) BETWEEN 28 AND 699052 AND webp ~ '^[A-Za-z0-9+/]+={0,2}$'
   AND octet_length(decode(webp,'base64')) BETWEEN 20 AND
     (CASE kind WHEN 'avatar' THEN 65536 ELSE 524288 END)
   AND substr(decode(webp,'base64'),1,4)=decode('52494646','hex')
   AND substr(decode(webp,'base64'),9,4)=decode('57454250','hex')),
 PRIMARY KEY(profile_id,kind)
);
ALTER TABLE public.profile_pictures ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.profile_pictures FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.profile_pictures TO service_role;
CREATE VIEW public.nv_visible_pictures WITH (security_barrier=true) AS
 SELECT i.profile_id,i.kind,i.webp,d.username
 FROM public.profile_pictures i LEFT JOIN public.nv_professional_directory d ON d.id=i.profile_id
 WHERE (SELECT auth.uid()) IS NOT NULL AND (i.profile_id=(SELECT auth.uid()) OR d.id IS NOT NULL);
REVOKE ALL ON public.nv_visible_pictures FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.nv_visible_pictures TO authenticated;
DO $check$
BEGIN
 IF has_any_column_privilege('authenticated','public.profile_pictures','SELECT,INSERT,UPDATE')
 OR has_table_privilege('authenticated','public.profile_pictures','DELETE')
 OR has_any_column_privilege('anon','public.profile_pictures','SELECT')
 OR has_any_column_privilege('anon','public.nv_visible_pictures','SELECT')
 OR has_any_column_privilege('authenticated','public.nv_visible_pictures','INSERT,UPDATE')
 THEN RAISE EXCEPTION 'Revisar permisos de imágenes'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '026' AS migracion,relrowsecurity AS rls_activado,
 has_table_privilege('authenticated','public.nv_visible_pictures','SELECT') AS con_sesion,
 has_any_column_privilege('authenticated','public.profile_pictures','UPDATE') AS cambio_directo,
 has_any_column_privilege('anon','public.nv_visible_pictures','SELECT') AS anonimo
 FROM pg_class WHERE oid='public.profile_pictures'::regclass;
