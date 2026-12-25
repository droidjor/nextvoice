-- 10C. No exponer nv_contact_api ni nv_chat mediante la Data API.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
CREATE SCHEMA nv_contact_api;
REVOKE ALL ON SCHEMA nv_contact_api FROM PUBLIC, anon, authenticated, service_role;
GRANT USAGE ON SCHEMA nv_contact_api TO authenticated;

CREATE FUNCTION nv_contact_api.first_contact(p_viewer uuid,p_target uuid,p_mode text,p_alias text,p_body text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $contact$
DECLARE
  me uuid := auth.uid();
  src public.profiles%ROWTYPE;
  dst public.profiles%ROWTYPE;
  t nv_chat.threads%ROWTYPE;
  kind text;
  label_text text;
  result text;
  denied constant jsonb := '{"mode":"unavailable"}';
BEGIN
  IF me IS NULL OR me IS DISTINCT FROM p_viewer OR p_target IS NULL OR me=p_target
    OR p_mode IS NULL OR p_mode NOT IN ('preview','request','direct') THEN RETURN denied; END IF;
  IF p_mode <> 'preview' THEN
    IF p_body IS NULL OR char_length(p_body) NOT BETWEEN 1 AND 2000 OR p_body !~ '[^[:space:]]'
      THEN RETURN '{"mode":"invalid"}'; END IF;
    -- Igual orden de bloqueo que send_text y respond, antes de comprobar el hilo.
    PERFORM 1 FROM public.profiles WHERE id IN (me,p_target) ORDER BY id FOR UPDATE;
  END IF;
  SELECT * INTO src FROM public.profiles WHERE id=me;
  SELECT * INTO dst FROM public.profiles WHERE id=p_target;
  IF src.allow_messages IS NOT TRUE THEN RETURN '{"mode":"disabled"}'; END IF;
  IF dst.allow_messages IS NOT TRUE OR dst.user_type IS DISTINCT FROM 'professional'
    OR dst.profile_visibility IS DISTINCT FROM 'public'
    OR EXISTS (SELECT 1 FROM nv_chat.blocks WHERE (owner_id=me AND blocked_id=p_target)
      OR (owner_id=p_target AND blocked_id=me)) THEN RETURN denied; END IF;
  SELECT * INTO t FROM nv_chat.threads WHERE (starter=me AND recipient=p_target)
    OR (starter=p_target AND recipient=me);
  IF FOUND THEN
    IF t.state='active' THEN RETURN '{"mode":"existing"}'; END IF;
    IF t.state='pending' AND t.starter=me THEN RETURN '{"mode":"pending"}'; END IF;
    IF t.state='pending' THEN RETURN '{"mode":"incoming"}'; END IF;
    RETURN denied;
  END IF;
  IF dst.contact_preference='professionals' AND src.user_type<>'professional' THEN RETURN denied; END IF;
  kind := CASE WHEN src.user_type='professional' AND dst.contact_preference IN ('standard','professionals')
    THEN 'direct' ELSE 'request' END;
  label_text := coalesce('@'||nullif(btrim(src.username),''),CASE WHEN src.user_type='fan' THEN 'Aficionado' ELSE 'Profesional' END);
  IF p_mode='preview' THEN RETURN jsonb_build_object('mode',kind,'alias',label_text); END IF;
  IF p_mode<>kind OR p_alias IS DISTINCT FROM label_text THEN RETURN '{"mode":"changed"}'; END IF;
  result := nv_chat.send_text(p_target,p_body);
  RETURN jsonb_build_object('mode',CASE result WHEN 'pending' THEN 'sent_request'
    WHEN 'active' THEN 'sent_direct' ELSE result END);
END;
$contact$;

CREATE FUNCTION public.nv_first_contact(p_viewer uuid,p_target uuid,p_mode text,p_alias text,p_body text)
RETURNS jsonb LANGUAGE sql SECURITY INVOKER SET search_path='' AS $rpc$
  SELECT nv_contact_api.first_contact($1,$2,$3,$4,$5);
$rpc$;
REVOKE ALL ON FUNCTION nv_contact_api.first_contact(uuid,uuid,text,text,text),
  public.nv_first_contact(uuid,uuid,text,text,text) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION nv_contact_api.first_contact(uuid,uuid,text,text,text),
  public.nv_first_contact(uuid,uuid,text,text,text) TO authenticated;
DO $check$
BEGIN
  IF has_schema_privilege('authenticated','nv_chat','USAGE')
    OR has_schema_privilege('anon','nv_contact_api','USAGE')
    OR has_function_privilege('anon','public.nv_first_contact(uuid,uuid,text,text,text)','EXECUTE')
    OR has_function_privilege('anon','nv_contact_api.first_contact(uuid,uuid,text,text,text)','EXECUTE')
    OR NOT has_function_privilege('authenticated','public.nv_first_contact(uuid,uuid,text,text,text)','EXECUTE')
    THEN RAISE EXCEPTION 'Revisar permisos de primer contacto'; END IF;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '014' AS migracion,
  has_function_privilege('authenticated','public.nv_first_contact(uuid,uuid,text,text,text)','EXECUTE') AS contacto,
  has_function_privilege('anon','public.nv_first_contact(uuid,uuid,text,text,text)','EXECUTE') AS anonimo,
  has_schema_privilege('authenticated','nv_chat','USAGE') AS acceso_directo,
  (SELECT count(*) FROM nv_chat.messages) AS mensajes;
