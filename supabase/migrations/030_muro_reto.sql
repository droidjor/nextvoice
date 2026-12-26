-- 13C4. Solo el servidor llama a estas funciones con el usuario validado.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
DO $pre$
BEGIN
 IF NOT EXISTS (SELECT FROM storage.buckets WHERE id='nextvoice-borradores' AND public IS FALSE)
 OR EXISTS (SELECT FROM pg_policy WHERE polrelid='storage.objects'::regclass)
 OR NOT EXISTS (SELECT FROM pg_class WHERE oid='storage.objects'::regclass AND relrowsecurity)
 THEN RAISE EXCEPTION 'Revisar el almacenamiento privado'; END IF;
END;
$pre$;
CREATE TABLE public.challenge_reports (
 entry_id uuid NOT NULL REFERENCES public.challenge_entries(id) ON DELETE CASCADE,
 reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 reason text NOT NULL CHECK(reason IN ('rights','content','quality','offtopic')),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(entry_id,reporter_id)
);
ALTER TABLE public.challenge_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.challenge_reports FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.challenge_reports TO service_role;

-- Resultado interno. El servidor omite los datos de almacenamiento antes de responder.
CREATE FUNCTION public.nv_wall(p_viewer uuid,p_entry uuid)
RETURNS TABLE(id uuid,profile_id uuid,revision uuid,kind text,duration_ms integer,
 size_bytes integer,alias text,reported boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $fn$
 SELECT e.id,d.profile_id,d.revision,d.kind,d.duration_ms,d.size_bytes,
   CASE WHEN e.signature='username' THEN e.alias_snapshot END,
   EXISTS(SELECT FROM public.challenge_reports r WHERE r.entry_id=e.id AND r.reporter_id=p_viewer)
 FROM public.challenge_entries e JOIN public.challenge_drafts d ON e.revision=d.revision
 WHERE e.state='approved' AND d.challenge='el-quinto-eco'
   AND (p_entry IS NULL OR e.id=p_entry)
   AND EXISTS(SELECT FROM public.profiles v WHERE v.id=p_viewer)
   AND NOT EXISTS(SELECT FROM nv_chat.blocks b
      WHERE (b.owner_id=p_viewer AND b.blocked_id=d.profile_id)
         OR (b.blocked_id=p_viewer AND b.owner_id=d.profile_id))
 ORDER BY e.submitted_at DESC,e.id DESC LIMIT 50
$fn$;
CREATE FUNCTION public.nv_report_entry(p_viewer uuid,p_entry uuid,p_reason text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
BEGIN
 IF p_entry IS NULL OR p_reason IS NULL OR p_reason NOT IN ('rights','content','quality','offtopic')
 THEN RETURN false; END IF;
 PERFORM 1 FROM public.challenge_entries WHERE id=p_entry AND state='approved' FOR SHARE;
 IF NOT FOUND THEN RETURN false; END IF;
 IF NOT EXISTS(SELECT FROM public.nv_wall(p_viewer,p_entry) w WHERE w.profile_id<>p_viewer)
 THEN RETURN false; END IF;
 INSERT INTO public.challenge_reports(entry_id,reporter_id,reason)
 VALUES(p_entry,p_viewer,p_reason) ON CONFLICT DO NOTHING;
 RETURN true;
END;
$fn$;
REVOKE ALL ON FUNCTION public.nv_wall(uuid,uuid),public.nv_report_entry(uuid,uuid,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.nv_wall(uuid,uuid),public.nv_report_entry(uuid,uuid,text) TO service_role;
DO $check$
DECLARE role_name text;
BEGIN
 FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
  IF has_function_privilege(role_name,'public.nv_wall(uuid,uuid)','EXECUTE')
    OR has_function_privilege(role_name,'public.nv_report_entry(uuid,uuid,text)','EXECUTE')
    OR has_any_column_privilege(role_name,'public.challenge_reports','SELECT,INSERT,UPDATE')
    OR has_table_privilege(role_name,'public.challenge_reports','DELETE')
  THEN RAISE EXCEPTION 'Revisar permisos del muro'; END IF;
 END LOOP;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '030' AS migracion,
 has_function_privilege('service_role','public.nv_wall(uuid,uuid)','EXECUTE') AS servidor,
 has_function_privilege('authenticated','public.nv_wall(uuid,uuid)','EXECUTE') AS acceso_directo,
 has_function_privilege('anon','public.nv_wall(uuid,uuid)','EXECUTE') AS anonimo,
 (SELECT count(*) FROM public.challenge_entries WHERE state='approved') AS aprobadas,
 (SELECT count(*) FROM public.challenge_reports) AS denuncias;
