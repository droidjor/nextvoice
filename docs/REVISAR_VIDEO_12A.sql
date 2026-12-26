-- 12A. Solo consulta configuración y catálogos. No lee perfiles, usuarios ni archivos.
SELECT
  to_regclass('public.nv_professional_directory') IS NOT NULL AS directorio,
  to_regclass('public.profile_videos') IS NOT NULL AS tabla_videos_existe,
  (SELECT relrowsecurity FROM pg_class WHERE oid = to_regclass('storage.objects')) AS rls_objetos,
  (SELECT count(*) FROM pg_policies WHERE schemaname = 'storage'
     AND tablename = 'objects') AS politicas_objetos,
  EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'storage'
    AND table_name = 'objects' AND column_name = 'owner_id') AS columna_owner_id,
  EXISTS (SELECT 1 FROM storage.buckets WHERE id = 'nextvoice-videos'
    OR name = 'nextvoice-videos') AS bucket_existe,
  (SELECT bool_or(b.public) FROM storage.buckets AS b WHERE id = 'nextvoice-videos'
    OR name = 'nextvoice-videos') AS bucket_publico;
