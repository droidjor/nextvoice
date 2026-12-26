-- 023. Una miniatura por vídeo. No modifica los MP4 ni sus fichas.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
DO $pre$
BEGIN
 IF NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='public.profile_videos'::regclass
   AND conname='nv_video_profile_slot') OR NOT EXISTS (SELECT FROM pg_class
   WHERE oid='public.profile_videos'::regclass AND relrowsecurity) THEN
   RAISE EXCEPTION 'Revisar 022 y RLS de vídeos';
 END IF;
END;
$pre$;
CREATE TABLE public.video_posters (
 video_id uuid PRIMARY KEY REFERENCES public.profile_videos(id) ON DELETE CASCADE,
 webp text NOT NULL CHECK (octet_length(webp) BETWEEN 28 AND 87384
   AND webp ~ '^[A-Za-z0-9+/]+={0,2}$'
   AND octet_length(decode(webp,'base64')) BETWEEN 20 AND 65536
   AND substr(decode(webp,'base64'),1,4)=decode('52494646','hex')
   AND substr(decode(webp,'base64'),9,4)=decode('57454250','hex')),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.video_posters ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.video_posters FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT, INSERT (video_id,webp) ON public.video_posters TO service_role;
DO $check$
BEGIN
 IF has_any_column_privilege('authenticated','public.video_posters','SELECT,INSERT,UPDATE')
   OR has_any_column_privilege('anon','public.video_posters','SELECT,INSERT,UPDATE')
   OR has_table_privilege('authenticated','public.video_posters','DELETE,TRUNCATE')
   OR has_table_privilege('anon','public.video_posters','DELETE,TRUNCATE')
   OR NOT has_column_privilege('service_role','public.video_posters','webp','INSERT')
   OR NOT has_table_privilege('service_role','public.video_posters','SELECT') THEN
   RAISE EXCEPTION 'Revisar permisos de miniaturas';
 END IF;
END;
$check$;
NOTIFY pgrst, 'reload schema';
COMMIT;
SELECT '023' AS migracion, relrowsecurity AS rls_activado,
 has_any_column_privilege('anon',oid,'SELECT') AS lectura_anonima,
 has_any_column_privilege('authenticated',oid,'SELECT') AS lectura_directa,
 (SELECT count(*) FROM public.video_posters) AS miniaturas
FROM pg_class WHERE oid='public.video_posters'::regclass;
