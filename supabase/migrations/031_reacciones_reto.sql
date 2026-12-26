-- 13E · Colección Legado. El servidor obtiene la identidad de la sesión.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
CREATE TABLE public.challenge_reactions (
 entry_id uuid NOT NULL REFERENCES public.challenge_entries(id) ON DELETE CASCADE,
 viewer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 choice text NOT NULL CHECK(choice IN ('sublime','encanta','estelar','florece','de-piedra')),
 PRIMARY KEY(entry_id,viewer_id)
);
ALTER TABLE public.challenge_reactions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.challenge_reactions FROM PUBLIC,anon,authenticated,service_role;

CREATE FUNCTION public.nv_reacted_wall(p_viewer uuid,p_entry uuid)
RETURNS TABLE(id uuid,profile_id uuid,revision uuid,kind text,duration_ms integer,
 size_bytes integer,alias text,reported boolean,selected text,
 sublime bigint,encanta bigint,estelar bigint,florece bigint,"de-piedra" bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $fn$
 SELECT w.*,t.* FROM public.nv_wall(p_viewer,p_entry) w
 CROSS JOIN LATERAL (
  SELECT max(r.choice) FILTER (WHERE r.viewer_id=p_viewer),
    count(*) FILTER (WHERE r.choice='sublime'),count(*) FILTER (WHERE r.choice='encanta'),
    count(*) FILTER (WHERE r.choice='estelar'),count(*) FILTER (WHERE r.choice='florece'),
    count(*) FILTER (WHERE r.choice='de-piedra')
  FROM public.challenge_reactions r
  WHERE r.entry_id=w.id AND NOT EXISTS (
   SELECT FROM nv_chat.blocks b
   WHERE (b.owner_id=r.viewer_id AND b.blocked_id IN (w.profile_id,p_viewer))
      OR (b.blocked_id=r.viewer_id AND b.owner_id IN (w.profile_id,p_viewer))
  )
 ) t
 JOIN public.challenge_entries e ON e.id=w.id
 ORDER BY e.submitted_at DESC,e.id DESC
$fn$;
CREATE FUNCTION public.nv_react(p_viewer uuid,p_entry uuid,p_choice text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $fn$
BEGIN
 IF p_entry IS NULL OR p_choice IS NULL OR p_choice NOT IN ('sublime','encanta','estelar','florece','de-piedra','none')
 THEN RETURN false; END IF;
 PERFORM 1 FROM public.challenge_entries WHERE id=p_entry AND state='approved' FOR SHARE;
 IF NOT FOUND THEN RETURN false; END IF;
 IF NOT EXISTS(SELECT FROM public.nv_wall(p_viewer,p_entry) w WHERE w.profile_id<>p_viewer)
 THEN RETURN false; END IF;
 IF p_choice='none' THEN
   DELETE FROM public.challenge_reactions WHERE entry_id=p_entry AND viewer_id=p_viewer;
 ELSE
   INSERT INTO public.challenge_reactions(entry_id,viewer_id,choice) VALUES(p_entry,p_viewer,p_choice)
   ON CONFLICT(entry_id,viewer_id) DO UPDATE SET choice=excluded.choice;
 END IF;
 RETURN true;
END;
$fn$;
REVOKE ALL ON FUNCTION public.nv_reacted_wall(uuid,uuid),public.nv_react(uuid,uuid,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.nv_reacted_wall(uuid,uuid),public.nv_react(uuid,uuid,text) TO service_role;
DO $check$
DECLARE role_name text;
BEGIN
 FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
  IF has_function_privilege(role_name,'public.nv_react(uuid,uuid,text)','EXECUTE')
    OR has_function_privilege(role_name,'public.nv_reacted_wall(uuid,uuid)','EXECUTE')
    OR has_any_column_privilege(role_name,'public.challenge_reactions','SELECT,INSERT,UPDATE')
    OR has_table_privilege(role_name,'public.challenge_reactions','DELETE')
  THEN RAISE EXCEPTION 'Revisar permisos de reacciones'; END IF;
 END LOOP;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '031' AS migracion,
 has_function_privilege('service_role','public.nv_react(uuid,uuid,text)','EXECUTE') AS servidor,
 has_function_privilege('authenticated','public.nv_react(uuid,uuid,text)','EXECUTE') AS acceso_directo,
 has_function_privilege('anon','public.nv_react(uuid,uuid,text)','EXECUTE') AS anonimo,
 (SELECT count(*) FROM public.challenge_reactions) AS reacciones;
