-- Solo consulta la estructura. No lee usuarios, correos ni filas de perfiles.
SELECT 'tipo de category' AS apartado, format_type(a.atttypid, a.atttypmod) AS detalle
FROM pg_attribute a
WHERE a.attrelid = to_regclass('public.profile_categories')
  AND a.attname = 'category' AND NOT a.attisdropped
UNION ALL
SELECT 'restricción', pg_get_constraintdef(c.oid)
FROM pg_constraint c
WHERE c.conrelid = to_regclass('public.profile_categories')
  AND c.contype IN ('c','f') AND pg_get_constraintdef(c.oid) ILIKE '%category%'
UNION ALL
SELECT 'valor enum', e.enumlabel::text
FROM pg_enum e JOIN pg_attribute a ON a.atttypid = e.enumtypid
WHERE a.attrelid = to_regclass('public.profile_categories') AND a.attname = 'category'
UNION ALL
SELECT 'función de alta', CASE WHEN p.prosrc ILIKE '%categor%' THEN
  'Revisar el mapeo de categorías en handle_new_user'
  ELSE 'Sin referencia explícita a categorías en handle_new_user' END
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.proname = 'handle_new_user';
