-- Solo lectura. Ejecutar después de instalar 027 y crear el bucket privado.
WITH drafts AS (
 SELECT profile_id::text || '/' || challenge || '/' || revision::text ||
  CASE kind WHEN 'audio' THEN '.mp3' ELSE '.mp4' END AS path
 FROM public.challenge_drafts
), files AS (
 SELECT name AS path FROM storage.objects WHERE bucket_id='nextvoice-borradores'
)
SELECT b.id, b.public AS acceso_publico,b.file_size_limit AS limite_bytes,b.allowed_mime_types AS formatos,
 (SELECT count(*) FROM drafts) AS borradores,
 (SELECT count(*) FROM files) AS archivos,
 (SELECT count(*) FROM drafts JOIN files USING(path)) AS coinciden,
 (SELECT count(*) FROM files LEFT JOIN drafts USING(path) WHERE drafts.path IS NULL) AS sin_referencia,
 (SELECT count(*) FROM pg_policy WHERE polrelid='storage.objects'::regclass) AS politicas_objetos
FROM storage.buckets b WHERE b.id='nextvoice-borradores';
