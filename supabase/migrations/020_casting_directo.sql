-- 11B. Color persistente y guardado en una sola transacción con la sesión actual.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
ALTER TABLE public.casting_folders ADD COLUMN color text NOT NULL DEFAULT 'violet'
  CHECK (color IN ('violet','sky','sage','amber','rose'));
GRANT INSERT(color), UPDATE(color) ON public.casting_folders TO authenticated;

CREATE FUNCTION public.nv_casting_save(p_viewer uuid,p_kind text,p_target uuid,p_folder uuid,p_name text,p_color text)
RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $fn$
DECLARE
  me uuid := auth.uid();
  chosen uuid := p_folder;
BEGIN
  IF me IS NULL OR me IS DISTINCT FROM p_viewer OR p_target IS NULL OR p_kind IS NULL
     OR p_kind NOT IN ('person','demo') OR (chosen IS NULL) = (p_name IS NULL)
    THEN RAISE EXCEPTION 'Selección no disponible' USING ERRCODE='42501'; END IF;
  IF chosen IS NULL THEN
    INSERT INTO public.casting_folders(name,color) VALUES(p_name,p_color) RETURNING id INTO chosen;
  ELSIF NOT EXISTS (SELECT FROM public.casting_folders WHERE owner_id=me AND id=chosen)
    THEN RAISE EXCEPTION 'Carpeta no disponible' USING ERRCODE='42501';
  END IF;
  IF p_kind='person' THEN
    INSERT INTO public.saved_professionals(professional_id) VALUES(p_target) ON CONFLICT DO NOTHING;
    INSERT INTO public.casting_items(folder_id,professional_id) VALUES(chosen,p_target) ON CONFLICT DO NOTHING;
  ELSE
    INSERT INTO public.saved_demos(demo_id) VALUES(p_target) ON CONFLICT DO NOTHING;
    INSERT INTO public.casting_items(folder_id,demo_id) VALUES(chosen,p_target) ON CONFLICT DO NOTHING;
  END IF;
  RETURN chosen;
END;
$fn$;
REVOKE ALL ON FUNCTION public.nv_casting_save(uuid,text,uuid,uuid,text,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.nv_casting_save(uuid,text,uuid,uuid,text,text) TO authenticated;
DO $check$
BEGIN
 IF has_function_privilege('anon','public.nv_casting_save(uuid,text,uuid,uuid,text,text)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.nv_casting_save(uuid,text,uuid,uuid,text,text)','EXECUTE')
    OR has_column_privilege('authenticated','public.casting_folders','owner_id','INSERT,UPDATE')
    OR has_any_column_privilege('anon','public.casting_folders','SELECT,INSERT,UPDATE')
    OR (SELECT count(*) FROM pg_class WHERE oid IN ('public.casting_folders'::regclass,
      'public.casting_items'::regclass,'public.saved_demos'::regclass,'public.saved_professionals'::regclass)
      AND relrowsecurity)<>4
 THEN RAISE EXCEPTION 'Revisar permisos de casting'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '020' AS migracion,
 has_column_privilege('authenticated','public.casting_folders','color','UPDATE') AS editar_color,
 has_function_privilege('authenticated','public.nv_casting_save(uuid,text,uuid,uuid,text,text)','EXECUTE') AS guardar,
 has_function_privilege('anon','public.nv_casting_save(uuid,text,uuid,uuid,text,text)','EXECUTE') AS anonimo;
