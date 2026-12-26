-- 022. Ejecutar una vez tras el ensayo, con el servidor de desarrollo parado.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;
LOCK TABLE public.profile_videos IN ACCESS EXCLUSIVE MODE;
DO $pre$
BEGIN
 IF NOT EXISTS (SELECT FROM pg_class WHERE oid='public.profile_videos'::regclass AND relrowsecurity)
    OR NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='public.profile_videos'::regclass
      AND conname='nv_video_pilot_one' AND contype='u' AND pg_get_constraintdef(oid)='UNIQUE (profile_id)')
    OR NOT EXISTS (SELECT FROM storage.buckets WHERE id='nextvoice-videos' AND public IS FALSE
      AND file_size_limit=20971520 AND allowed_mime_types=ARRAY['video/mp4']::text[])
    OR EXISTS (SELECT FROM public.profile_videos WHERE status <> 'private') THEN
   RAISE EXCEPTION 'Revisar 021, Storage o reservas pendientes. No se aplicó 022.';
 END IF;
END;
$pre$;

-- El valor inicial asigna el primer hueco a los clips existentes. Conserva sus UUID.
ALTER TABLE public.profile_videos ADD COLUMN slot smallint NOT NULL DEFAULT 1;
ALTER TABLE public.profile_videos ALTER COLUMN slot DROP DEFAULT,
  ADD CONSTRAINT nv_video_slot_range CHECK (slot BETWEEN 1 AND 4),
  ADD CONSTRAINT nv_video_profile_slot UNIQUE (profile_id,slot);
ALTER TABLE public.profile_videos DROP CONSTRAINT nv_video_pilot_one;
GRANT INSERT (slot) ON public.profile_videos TO service_role;

DO $check$
BEGIN
 IF has_any_column_privilege('authenticated','public.profile_videos','INSERT,UPDATE')
   OR has_table_privilege('authenticated','public.profile_videos','DELETE,TRUNCATE')
   OR has_any_column_privilege('anon','public.profile_videos','SELECT,INSERT,UPDATE')
   OR NOT has_column_privilege('service_role','public.profile_videos','slot','INSERT')
   OR NOT has_column_privilege('service_role','public.profile_videos','title','UPDATE')
   OR has_column_privilege('service_role','public.profile_videos','slot','UPDATE') THEN
   RAISE EXCEPTION 'Permisos de vídeo inesperados';
 END IF;
END;
$check$;
NOTIFY pgrst, 'reload schema';
COMMIT;
SELECT '022' AS migracion, relrowsecurity AS rls_activado,
  has_column_privilege('service_role',oid,'slot','INSERT') AS reserva_servidor,
  has_any_column_privilege('authenticated',oid,'INSERT,UPDATE') AS escritura_directa,
  has_any_column_privilege('anon',oid,'SELECT') AS lectura_anonima,
  (SELECT count(*) FROM public.profile_videos) AS videos
FROM pg_class WHERE oid='public.profile_videos'::regclass;
