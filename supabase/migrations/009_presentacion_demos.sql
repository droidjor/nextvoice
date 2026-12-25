-- 08I. Ejecutar completo después de 008, con la aplicación detenida.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;

ALTER TABLE public.voice_demos
  ADD COLUMN category text NOT NULL DEFAULT 'other'
    CHECK (category IN ('other','dubbing','advertising','narration','audiobook','games','animation','voiceover')),
  ADD COLUMN display_order integer NOT NULL DEFAULT 0 CHECK (display_order >= 0);

UPDATE public.voice_demos SET display_order = slot WHERE status = 'published';
ALTER TABLE public.voice_demos ADD CONSTRAINT nv_demo_display_state
  CHECK ((status = 'published') = (display_order > 0));
GRANT UPDATE (category,display_order) ON public.voice_demos TO service_role;
GRANT INSERT (category) ON public.voice_demos TO service_role;

-- Una sola transacción para todas las posiciones. Nunca mueve slot ni el MP3.
CREATE FUNCTION public.nv_reorder_demos(p_owner uuid, p_before uuid[], p_after uuid[])
RETURNS boolean LANGUAGE plpgsql SECURITY INVOKER SET search_path = pg_catalog AS $fn$
DECLARE
  current_ids uuid[];
BEGIN
  PERFORM 1 FROM public.voice_demos WHERE profile_id = p_owner ORDER BY slot FOR UPDATE;
  SELECT array_agg(id ORDER BY display_order,slot) INTO current_ids
    FROM public.voice_demos WHERE profile_id = p_owner AND status = 'published';
  IF current_ids IS NULL OR current_ids IS DISTINCT FROM p_before
     OR cardinality(p_after) IS DISTINCT FROM cardinality(current_ids)
     OR (current_ids <@ p_after) IS NOT TRUE THEN
    RETURN false;
  END IF;
  UPDATE public.voice_demos AS d SET display_order = array_position(p_after,d.id)
    WHERE d.profile_id = p_owner AND d.status = 'published' AND d.id = ANY(current_ids);
  RETURN true;
END;
$fn$;
REVOKE ALL ON FUNCTION public.nv_reorder_demos(uuid,uuid[],uuid[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.nv_reorder_demos(uuid,uuid[],uuid[]) TO service_role;

DO $check$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'public.voice_demos'::regclass AND relrowsecurity)
    OR has_any_column_privilege('authenticated','public.voice_demos','INSERT,UPDATE')
    OR has_table_privilege('authenticated','public.voice_demos','DELETE')
    OR has_any_column_privilege('anon','public.voice_demos','SELECT,INSERT,UPDATE')
    OR has_function_privilege('anon','public.nv_reorder_demos(uuid,uuid[],uuid[])','EXECUTE')
    OR has_function_privilege('authenticated','public.nv_reorder_demos(uuid,uuid[],uuid[])','EXECUTE')
    OR NOT has_function_privilege('service_role','public.nv_reorder_demos(uuid,uuid[],uuid[])','EXECUTE')
    OR NOT has_column_privilege('service_role','public.voice_demos','display_order','UPDATE')
  THEN RAISE EXCEPTION 'Revisa los permisos de 007 y 008.'; END IF;
END;
$check$;
NOTIFY pgrst, 'reload schema';
COMMIT;

SELECT '009' AS migracion, relrowsecurity AS rls_activado,
  has_function_privilege('service_role','public.nv_reorder_demos(uuid,uuid[],uuid[])','EXECUTE') AS orden_servidor,
  has_function_privilege('authenticated','public.nv_reorder_demos(uuid,uuid[],uuid[])','EXECUTE') AS orden_directo,
  has_any_column_privilege('authenticated','public.voice_demos','UPDATE') AS edicion_directa
FROM pg_class WHERE oid = 'public.voice_demos'::regclass;
