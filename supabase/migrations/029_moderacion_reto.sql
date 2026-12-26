-- 13D. No concede el rol a ninguna cuenta ni abre el muro.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
CREATE TABLE public.challenge_moderators (
 profile_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 granted_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE TABLE public.challenge_decisions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 entry_id uuid NOT NULL,
 moderator_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
 decision text NOT NULL CHECK(decision IN ('approved','rejected','hidden')),
 reason text,
 decided_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
ALTER TABLE public.challenge_moderators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_decisions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.challenge_moderators,public.challenge_decisions FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT ON public.challenge_moderators TO service_role;
ALTER TABLE public.challenge_entries
 DROP CONSTRAINT challenge_entries_state_check,
 ADD COLUMN review_reason text,
 ADD CONSTRAINT nv_review_state CHECK (
   (state IN ('pending','approved') AND review_reason IS NULL) OR
   (state IN ('rejected','hidden') AND review_reason IS NOT NULL AND
    review_reason IN ('rights','content','quality','offtopic'))
 );
REVOKE UPDATE ON public.challenge_entries FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.nv_review_entry(p_actor uuid,p_entry uuid,p_decision text,p_reason text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
DECLARE prior text;
BEGIN
 PERFORM 1 FROM public.challenge_moderators WHERE profile_id=p_actor FOR SHARE;
 IF NOT FOUND THEN RETURN false; END IF;
 IF p_decision='approved' AND p_reason IS NULL THEN prior:='pending';
 ELSIF p_decision IN ('rejected','hidden') AND p_reason IN ('rights','content','quality','offtopic') THEN
   prior:=CASE WHEN p_decision='hidden' THEN 'approved' ELSE 'pending' END;
 ELSE RETURN false; END IF;
 UPDATE public.challenge_entries e SET state=p_decision,review_reason=p_reason
 FROM public.challenge_drafts d
 WHERE e.id=p_entry AND e.state=prior AND e.revision=d.revision AND d.profile_id<>p_actor
   AND d.challenge='el-quinto-eco';
 IF NOT FOUND THEN RETURN false; END IF;
 INSERT INTO public.challenge_decisions(entry_id,moderator_id,decision,reason)
 VALUES(p_entry,p_actor,p_decision,p_reason);
 RETURN true;
END;
$fn$;
REVOKE ALL ON FUNCTION public.nv_review_entry(uuid,uuid,text,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.nv_review_entry(uuid,uuid,text,text) TO service_role;
DO $check$
BEGIN
 IF has_function_privilege('authenticated','public.nv_review_entry(uuid,uuid,text,text)','EXECUTE')
 OR has_function_privilege('anon','public.nv_review_entry(uuid,uuid,text,text)','EXECUTE')
 OR has_any_column_privilege('authenticated','public.challenge_moderators','SELECT,INSERT,UPDATE')
 OR has_any_column_privilege('service_role','public.challenge_moderators','INSERT,UPDATE')
 OR has_any_column_privilege('service_role','public.challenge_entries','UPDATE')
 THEN RAISE EXCEPTION 'Revisar permisos de moderación'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '029' AS migracion,
 has_function_privilege('service_role','public.nv_review_entry(uuid,uuid,text,text)','EXECUTE') AS servidor,
 has_function_privilege('authenticated','public.nv_review_entry(uuid,uuid,text,text)','EXECUTE') AS acceso_directo,
 has_function_privilege('anon','public.nv_review_entry(uuid,uuid,text,text)','EXECUTE') AS anonimo,
 (SELECT count(*) FROM public.challenge_moderators) AS moderadores,
 (SELECT count(*) FROM public.challenge_entries WHERE state='pending') AS pendientes;
