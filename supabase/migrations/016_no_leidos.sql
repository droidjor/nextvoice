-- 10F. Conteos privados en la misma ventana que muestra 015.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
CREATE FUNCTION nv_contact_api.unread(p_viewer uuid,p_thread uuid,p_seen uuid[])
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE
  me uuid := auth.uid();
  result jsonb;
  denied constant jsonb := '{"status":"unavailable"}';
BEGIN
  IF me IS NULL OR p_viewer IS DISTINCT FROM me OR p_seen IS NULL
    OR cardinality(p_seen)>100 OR (p_thread IS NULL) <> (cardinality(p_seen)=0)
    THEN RETURN denied; END IF;
  IF p_thread IS NOT NULL THEN
    IF NOT EXISTS (
      SELECT FROM nv_chat.threads h WHERE h.id=p_thread AND h.state='active'
      AND me IN (h.starter,h.recipient)
      AND NOT EXISTS (SELECT FROM nv_chat.blocks b WHERE
        (b.owner_id=h.starter AND b.blocked_id=h.recipient) OR
        (b.owner_id=h.recipient AND b.blocked_id=h.starter))
    ) THEN RETURN denied; END IF;
    UPDATE nv_chat.messages m SET read_at=clock_timestamp()
      WHERE m.thread_id=p_thread AND m.id=ANY(p_seen) AND m.sender<>me AND m.read_at IS NULL;
  END IF;

  WITH recent AS (
    SELECT h.id,h.state,h.recipient
    FROM nv_chat.threads h
    CROSS JOIN LATERAL (SELECT created_at FROM nv_chat.messages WHERE thread_id=h.id
      ORDER BY created_at DESC,id DESC LIMIT 1) last_message
    WHERE me IN (h.starter,h.recipient) AND h.state IN ('active','pending')
      AND NOT EXISTS (SELECT FROM nv_chat.blocks b WHERE
        (b.owner_id=h.starter AND b.blocked_id=h.recipient) OR
        (b.owner_id=h.recipient AND b.blocked_id=h.starter))
    ORDER BY last_message.created_at DESC,h.id LIMIT 100
  ), counts AS (
    SELECT r.id,count(*) AS n FROM recent r
    CROSS JOIN LATERAL (SELECT sender,read_at FROM nv_chat.messages WHERE thread_id=r.id
      ORDER BY created_at DESC,id DESC LIMIT 100) m
    WHERE r.state='active' AND m.sender<>me AND m.read_at IS NULL GROUP BY r.id
  )
  SELECT jsonb_build_object('status','ok',
    'requests',(SELECT count(*) FROM recent WHERE state='pending' AND recipient=me),
    'counts',coalesce(jsonb_object_agg(id::text,n),'{}'::jsonb)) INTO result FROM counts;
  RETURN result;
END;
$fn$;
CREATE FUNCTION public.nv_unread(p_viewer uuid,p_thread uuid,p_seen uuid[])
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $rpc$
BEGIN
  RETURN nv_contact_api.unread(p_viewer,p_thread,p_seen);
END;
$rpc$;
REVOKE ALL ON FUNCTION nv_contact_api.unread(uuid,uuid,uuid[]),
  public.nv_unread(uuid,uuid,uuid[]) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION nv_contact_api.unread(uuid,uuid,uuid[]),
  public.nv_unread(uuid,uuid,uuid[]) TO authenticated;
DO $check$
BEGIN
 IF has_schema_privilege('authenticated','nv_chat','USAGE')
  OR has_function_privilege('anon','public.nv_unread(uuid,uuid,uuid[])','EXECUTE')
  OR has_function_privilege('anon','nv_contact_api.unread(uuid,uuid,uuid[])','EXECUTE')
  OR NOT has_function_privilege('authenticated','public.nv_unread(uuid,uuid,uuid[])','EXECUTE')
 THEN RAISE EXCEPTION 'Revisar permisos de lectura'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '016' AS migracion,
  has_function_privilege('authenticated','public.nv_unread(uuid,uuid,uuid[])','EXECUTE') AS contador,
  has_function_privilege('anon','public.nv_unread(uuid,uuid,uuid[])','EXECUTE') AS anonimo,
  has_schema_privilege('authenticated','nv_chat','USAGE') AS acceso_directo;
