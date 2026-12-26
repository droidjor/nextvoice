-- 10G. No exponer nv_chat ni nv_contact_api.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
CREATE FUNCTION nv_contact_api.controls(p_viewer uuid,p_action text,p_thread uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $fn$
DECLARE
  me uuid := auth.uid();
  peer uuid;
  rows_json jsonb;
  denied constant jsonb := '{"status":"unavailable"}';
BEGIN
  IF me IS NULL OR me IS DISTINCT FROM p_viewer OR p_action IS NULL
    OR p_action NOT IN ('list','unblock','restore') THEN RETURN denied; END IF;
  IF p_action='list' THEN
    IF p_thread IS NOT NULL THEN RETURN denied; END IF;
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id',h.id,'kind',CASE WHEN own.owner_id IS NOT NULL THEN 'blocked' ELSE 'declined' END,
      'alias',coalesce('@'||nullif(btrim(p.username),''),CASE WHEN p.user_type='fan'
        THEN 'Aficionado' ELSE 'Profesional' END)
    ) ORDER BY p.username,h.id),'[]'::jsonb) INTO rows_json
    FROM nv_chat.threads h
    JOIN public.profiles p ON p.id=CASE WHEN h.starter=me THEN h.recipient ELSE h.starter END
    LEFT JOIN nv_chat.blocks own ON own.owner_id=me AND own.blocked_id=p.id
    WHERE me IN (h.starter,h.recipient) AND
      (own.owner_id IS NOT NULL OR (h.recipient=me AND h.state='declined'
        AND NOT EXISTS (SELECT FROM nv_chat.blocks b WHERE b.owner_id=p.id AND b.blocked_id=me)));
    RETURN jsonb_build_object('status','ok','items',rows_json);
  END IF;

  SELECT CASE WHEN starter=me THEN recipient ELSE starter END INTO peer
    FROM nv_chat.threads WHERE id=p_thread AND me IN (starter,recipient);
  IF peer IS NULL THEN RETURN denied; END IF;
  PERFORM 1 FROM public.profiles WHERE id IN (me,peer) ORDER BY id FOR UPDATE;
  IF p_action='unblock' THEN
    DELETE FROM nv_chat.blocks WHERE owner_id=me AND blocked_id=peer;
    IF NOT FOUND THEN RETURN denied; END IF;
  ELSE
    -- Solo el destinatario de la solicitud original puede reconsiderarla.
    UPDATE nv_chat.threads SET state='pending' WHERE id=p_thread AND starter=peer AND recipient=me
      AND state='declined'
      AND NOT EXISTS (SELECT FROM nv_chat.blocks WHERE (owner_id=me AND blocked_id=peer)
                      OR (owner_id=peer AND blocked_id=me))
      AND EXISTS (SELECT FROM public.profiles r JOIN public.profiles s ON s.id=peer
        WHERE r.id=me AND r.user_type='professional' AND r.profile_visibility='public'
          AND r.allow_messages AND s.allow_messages
          AND (r.contact_preference<>'professionals' OR s.user_type='professional'));
    IF NOT FOUND THEN RETURN denied; END IF;
  END IF;
  RETURN '{"status":"ok"}';
END;
$fn$;
CREATE FUNCTION public.nv_message_controls(p_viewer uuid,p_action text,p_thread uuid)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $rpc$
  SELECT nv_contact_api.controls($1,$2,$3);
$rpc$;
REVOKE ALL ON FUNCTION nv_contact_api.controls(uuid,text,uuid),
  public.nv_message_controls(uuid,text,uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION nv_contact_api.controls(uuid,text,uuid),
  public.nv_message_controls(uuid,text,uuid) TO authenticated;
DO $check$
BEGIN
 IF has_schema_privilege('authenticated','nv_chat','USAGE')
  OR has_function_privilege('anon','public.nv_message_controls(uuid,text,uuid)','EXECUTE')
  OR has_function_privilege('anon','nv_contact_api.controls(uuid,text,uuid)','EXECUTE')
  OR NOT has_function_privilege('authenticated','public.nv_message_controls(uuid,text,uuid)','EXECUTE')
 THEN RAISE EXCEPTION 'Revisar aislamiento de la gestión de mensajes'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '018' AS migracion,
  has_function_privilege('authenticated','public.nv_message_controls(uuid,text,uuid)','EXECUTE') AS gestion,
  has_function_privilege('anon','public.nv_message_controls(uuid,text,uuid)','EXECUTE') AS anonimo,
  has_schema_privilege('authenticated','nv_chat','USAGE') AS acceso_directo;
