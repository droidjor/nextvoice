-- 10D. No exponer nv_chat ni nv_contact_api.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;

CREATE FUNCTION nv_contact_api.inbox(p_viewer uuid,p_action text,p_thread uuid,p_body text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE
  me uuid := auth.uid();
  peer uuid;
  t nv_chat.threads%ROWTYPE;
  outcome text;
  items jsonb;
  denied constant jsonb := '{"status":"unavailable"}';
BEGIN
  IF me IS NULL OR me IS DISTINCT FROM p_viewer THEN RETURN denied; END IF;
  IF p_action='list' THEN
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id',q.id,'alias',q.label,'state',q.kind,'last',q.body,'at',q.stamp
    ) ORDER BY q.stamp DESC,q.id),'[]'::jsonb) INTO items
    FROM (
      SELECT h.id,coalesce('@'||nullif(btrim(p.username),''),CASE WHEN p.user_type='fan'
        THEN 'Aficionado' ELSE 'Profesional' END) AS label,
        CASE WHEN h.state='active' THEN 'active' WHEN h.recipient=me THEN 'incoming' ELSE 'outgoing' END AS kind,
        left(m.body,120) AS body,m.created_at AS stamp
      FROM nv_chat.threads h
      JOIN public.profiles p ON p.id=CASE WHEN h.starter=me THEN h.recipient ELSE h.starter END
      CROSS JOIN LATERAL (SELECT body,created_at FROM nv_chat.messages WHERE thread_id=h.id
        ORDER BY created_at DESC,id DESC LIMIT 1) m
      WHERE me IN (h.starter,h.recipient) AND h.state IN ('active','pending')
        AND NOT EXISTS (SELECT FROM nv_chat.blocks b WHERE (b.owner_id=me AND b.blocked_id=p.id)
          OR (b.owner_id=p.id AND b.blocked_id=me))
      ORDER BY stamp DESC,h.id LIMIT 100
    ) q;
    RETURN jsonb_build_object('status','ok','items',items);
  END IF;
  SELECT CASE WHEN starter=me THEN recipient ELSE starter END INTO peer
    FROM nv_chat.threads WHERE id=p_thread AND me IN (starter,recipient);
  IF peer IS NULL THEN RETURN denied; END IF;
  IF p_action IN ('accept','decline','reply','block') THEN
    PERFORM 1 FROM public.profiles WHERE id IN (me,peer) ORDER BY id FOR UPDATE;
  END IF;
  SELECT * INTO t FROM nv_chat.threads WHERE id=p_thread AND me IN (starter,recipient);
  IF NOT FOUND OR t.state='declined' OR EXISTS (SELECT FROM nv_chat.blocks
    WHERE (owner_id=me AND blocked_id=peer) OR (owner_id=peer AND blocked_id=me))
    THEN RETURN denied; END IF;
  IF p_action='open' THEN
    SELECT coalesce(jsonb_agg(jsonb_build_object('id',q.id,'mine',q.sender=me,'text',q.body,'at',q.created_at)
      ORDER BY q.created_at,q.id),'[]'::jsonb) INTO items
    FROM (SELECT id,sender,body,created_at FROM nv_chat.messages WHERE thread_id=t.id
      ORDER BY created_at DESC,id DESC LIMIT 100) q;
    RETURN jsonb_build_object('status','ok','messages',items,'state',CASE WHEN t.state='active'
      THEN 'active' WHEN me=t.recipient THEN 'incoming' ELSE 'outgoing' END);
  ELSIF p_action='block' THEN
    INSERT INTO nv_chat.blocks(owner_id,blocked_id) VALUES(me,peer);
  ELSIF p_action IN ('accept','decline') THEN
    IF NOT nv_chat.respond(t.id,p_action='accept') THEN RETURN denied; END IF;
  ELSIF p_action='reply' AND t.state='active' THEN
    outcome := nv_chat.send_text(peer,p_body);
    IF outcome='limited' THEN RETURN '{"status":"limited"}'; END IF;
    IF outcome IS DISTINCT FROM 'active' THEN RETURN denied; END IF;
  ELSE RETURN denied;
  END IF;
  RETURN '{"status":"ok"}';
END;
$fn$;
CREATE FUNCTION public.nv_inbox(p_viewer uuid,p_action text,p_thread uuid,p_body text)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $rpc$
  SELECT nv_contact_api.inbox($1,$2,$3,$4);
$rpc$;
REVOKE ALL ON FUNCTION nv_contact_api.inbox(uuid,text,uuid,text),
  public.nv_inbox(uuid,text,uuid,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION nv_contact_api.inbox(uuid,text,uuid,text),
  public.nv_inbox(uuid,text,uuid,text) TO authenticated;
DO $check$
BEGIN
 IF has_schema_privilege('authenticated','nv_chat','USAGE')
  OR has_function_privilege('anon','public.nv_inbox(uuid,text,uuid,text)','EXECUTE')
  OR has_function_privilege('anon','nv_contact_api.inbox(uuid,text,uuid,text)','EXECUTE')
  OR NOT has_function_privilege('authenticated','public.nv_inbox(uuid,text,uuid,text)','EXECUTE')
 THEN RAISE EXCEPTION 'Revisar aislamiento de la bandeja'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '015' AS migracion,
  has_function_privilege('authenticated','public.nv_inbox(uuid,text,uuid,text)','EXECUTE') AS bandeja,
  has_function_privilege('anon','public.nv_inbox(uuid,text,uuid,text)','EXECUTE') AS anonimo,
  has_schema_privilege('authenticated','nv_chat','USAGE') AS acceso_directo,
  (SELECT count(*) FROM nv_chat.messages) AS mensajes;
