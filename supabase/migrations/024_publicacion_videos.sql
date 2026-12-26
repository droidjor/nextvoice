-- 024. Publicación voluntaria dentro de NextVoice. El bucket no se hace público.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
DO $pre$
BEGIN
 IF NOT EXISTS (SELECT FROM storage.buckets WHERE id='nextvoice-videos' AND public IS FALSE)
    OR NOT EXISTS (SELECT FROM pg_class WHERE oid='public.profile_videos'::regclass AND relrowsecurity)
    OR NOT EXISTS (SELECT FROM pg_class WHERE oid='public.video_posters'::regclass AND relrowsecurity)
    OR EXISTS (SELECT FROM public.profile_videos WHERE status<>'private') THEN
   RAISE EXCEPTION 'Revisar el bucket, 021-023 y reservas pendientes';
 END IF;
END;
$pre$;
ALTER TABLE public.profile_videos DROP CONSTRAINT profile_videos_status_check,
 ADD CONSTRAINT nv_video_status_024 CHECK (status IN ('pending','private','published','deleting'));
ALTER POLICY nv_video_owner ON public.profile_videos TO authenticated
 USING (profile_id=(SELECT auth.uid()) AND status IN ('private','published'));

-- Proyección limitada deliberadamente. La tabla base sigue siendo solo del titular.
CREATE VIEW public.nv_visible_videos WITH (security_barrier=true) AS
 SELECT v.id,v.profile_id,v.title,v.duration_ms,v.width,v.height
 FROM public.profile_videos v JOIN public.nv_professional_directory d ON d.id=v.profile_id
 WHERE v.status='published' AND d.username ~ '^[A-Za-z0-9_-]{1,40}$'
 AND (SELECT auth.uid()) IS NOT NULL;
REVOKE ALL ON public.nv_visible_videos FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.nv_visible_videos TO authenticated;
DO $check$
BEGIN
 IF has_any_column_privilege('anon','public.nv_visible_videos','SELECT')
   OR has_any_column_privilege('authenticated','public.nv_visible_videos','UPDATE,INSERT')
   OR has_any_column_privilege('authenticated','public.profile_videos','UPDATE,INSERT')
   OR has_any_column_privilege('authenticated','public.video_posters','SELECT')
   OR NOT has_table_privilege('authenticated','public.nv_visible_videos','SELECT') THEN
   RAISE EXCEPTION 'Permisos inesperados en 024';
 END IF;
END;
$check$;
NOTIFY pgrst, 'reload schema';
COMMIT;
SELECT '024' AS migracion,has_table_privilege('authenticated','public.nv_visible_videos','SELECT') AS con_sesion,
 has_any_column_privilege('anon','public.nv_visible_videos','SELECT') AS anonimo,
 has_column_privilege('authenticated','public.profile_videos','status','UPDATE') AS cambio_directo,
 count(*) FILTER(WHERE status='published') AS publicados FROM public.profile_videos;
