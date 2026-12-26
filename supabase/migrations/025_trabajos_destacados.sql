-- 12B. Tres créditos por ficha. El orden es el de la lista guardada.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
CREATE TABLE public.profile_highlights (
 profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 slot smallint NOT NULL CHECK (slot BETWEEN 1 AND 3),
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 100 AND title ~ '[^[:space:]]' AND title !~ '[[:cntrl:]]'),
 credit text NOT NULL CHECK (char_length(credit) BETWEEN 1 AND 90 AND credit ~ '[^[:space:]]' AND credit !~ '[[:cntrl:]]'),
 work_year smallint CHECK (work_year BETWEEN 1000 AND 9999),
 demo_id uuid REFERENCES public.voice_demos(id) ON DELETE SET NULL,
 video_id uuid REFERENCES public.profile_videos(id) ON DELETE SET NULL,
 CHECK (num_nonnulls(demo_id,video_id)<=1),
 PRIMARY KEY(profile_id,slot)
);
ALTER TABLE public.profile_highlights ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.profile_highlights FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.profile_highlights TO authenticated;
CREATE POLICY nv_highlight_owner ON public.profile_highlights FOR SELECT TO authenticated
 USING (profile_id=(SELECT auth.uid()));

CREATE VIEW public.nv_visible_highlights WITH (security_barrier=true) AS
 SELECT h.profile_id,h.slot,h.title,h.credit,h.work_year,a.id AS demo_id,v.id AS video_id
 FROM public.profile_highlights h JOIN public.nv_professional_directory p ON p.id=h.profile_id
 LEFT JOIN public.voice_demos a ON a.id=h.demo_id AND a.profile_id=h.profile_id AND a.status='published'
 LEFT JOIN public.nv_visible_videos v ON v.id=h.video_id AND v.profile_id=h.profile_id
 WHERE (SELECT auth.uid()) IS NOT NULL AND p.username ~ '^[A-Za-z0-9_-]{1,40}$';
REVOKE ALL ON public.nv_visible_highlights FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.nv_visible_highlights TO authenticated;

-- Comparar la lista leída antes de sustituirla evita perder cambios de otra pestaña.
CREATE FUNCTION public.nv_save_highlights(p_account uuid,p_before jsonb,p_items jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE me uuid:=auth.uid(); previous jsonb; item record; n int:=0;
BEGIN
 IF me IS NULL OR me IS DISTINCT FROM p_account THEN RAISE insufficient_privilege; END IF;
 PERFORM 1 FROM public.profiles WHERE id=me AND user_type='professional' FOR UPDATE;
 IF NOT FOUND THEN RAISE insufficient_privilege; END IF;
 IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items)>3
    THEN RAISE invalid_parameter_value; END IF;
 SELECT coalesce(jsonb_agg(to_jsonb(h)-'profile_id' ORDER BY h.slot),'[]'::jsonb) INTO previous
 FROM public.profile_highlights h WHERE h.profile_id=me;
 IF previous IS DISTINCT FROM p_before THEN RETURN false; END IF;
 DELETE FROM public.profile_highlights WHERE profile_id=me;
 FOR item IN SELECT * FROM jsonb_to_recordset(p_items)
    AS x(title text,credit text,work_year integer,demo_id uuid,video_id uuid)
 LOOP
   n:=n+1;
   IF item.demo_id IS NOT NULL THEN
     PERFORM 1 FROM public.voice_demos WHERE id=item.demo_id AND profile_id=me AND status='published' FOR SHARE;
     IF NOT FOUND THEN RAISE invalid_parameter_value; END IF;
   END IF;
   IF item.video_id IS NOT NULL THEN
     PERFORM 1 FROM public.profile_videos WHERE id=item.video_id AND profile_id=me AND status='published' FOR SHARE;
     IF NOT FOUND THEN RAISE invalid_parameter_value; END IF;
   END IF;
   INSERT INTO public.profile_highlights(profile_id,slot,title,credit,work_year,demo_id,video_id)
    VALUES(me,n,btrim(item.title),btrim(item.credit),item.work_year,item.demo_id,item.video_id);
 END LOOP;
 RETURN true;
END;
$fn$;
REVOKE ALL ON FUNCTION public.nv_save_highlights(uuid,jsonb,jsonb) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.nv_save_highlights(uuid,jsonb,jsonb) TO authenticated;
DO $check$
BEGIN
 IF has_function_privilege('anon','public.nv_save_highlights(uuid,jsonb,jsonb)','EXECUTE')
    OR has_any_column_privilege('anon','public.nv_visible_highlights','SELECT')
    OR has_any_column_privilege('anon','public.profile_highlights','SELECT')
    OR has_any_column_privilege('authenticated','public.profile_highlights','INSERT,UPDATE')
    OR has_table_privilege('authenticated','public.profile_highlights','DELETE')
    THEN RAISE EXCEPTION 'Revisar permisos de destacados'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '025' AS migracion,relrowsecurity AS rls_activado,
 has_function_privilege('authenticated','public.nv_save_highlights(uuid,jsonb,jsonb)','EXECUTE') AS guardar,
 has_any_column_privilege('authenticated','public.profile_highlights','UPDATE') AS cambio_directo,
 has_any_column_privilege('anon','public.nv_visible_highlights','SELECT') AS anonimo
 FROM pg_class WHERE oid='public.profile_highlights'::regclass;
