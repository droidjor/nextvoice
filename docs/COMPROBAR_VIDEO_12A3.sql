-- Solo recuentos de la cuenta de prueba. No devuelve rutas, UUID ni títulos.
WITH pro AS (
  SELECT id FROM public.profiles WHERE username='nv06voz' AND user_type='professional'
), clips AS (
  SELECT v.* FROM public.profile_videos v JOIN pro p ON p.id=v.profile_id
), archivos AS (
  SELECT o.name,o.metadata FROM storage.objects o JOIN pro p ON split_part(o.name,'/',1)=p.id::text
  WHERE o.bucket_id='nextvoice-videos'
)
SELECT EXISTS(SELECT FROM pro) AS cuenta_prueba,
  (SELECT count(*) FROM clips) AS videos,
  (SELECT count(*) FROM clips WHERE status='private') AS privados,
  (SELECT count(*) FROM archivos) AS archivos,
  (SELECT count(*) FROM clips c JOIN archivos a
     ON a.name=c.profile_id::text||'/'||c.id::text||'.mp4'
     AND a.metadata->>'size'=c.size_bytes::text) AS coinciden;
