-- 10B. Esquema interno. No añadir nv_chat a los esquemas expuestos.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;
CREATE SCHEMA nv_chat;
REVOKE ALL ON SCHEMA nv_chat FROM PUBLIC, anon, authenticated, service_role;

CREATE TABLE nv_chat.threads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  starter uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  recipient uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  state text NOT NULL CHECK (state IN ('pending','active','declined')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (starter <> recipient)
);
CREATE UNIQUE INDEX one_thread_per_pair ON nv_chat.threads
  (least(starter,recipient), greatest(starter,recipient));
CREATE INDEX inbox_recipient ON nv_chat.threads(recipient,state);
CREATE INDEX inbox_starter ON nv_chat.threads(starter,state);

CREATE TABLE nv_chat.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  thread_id uuid NOT NULL REFERENCES nv_chat.threads(id) ON DELETE CASCADE,
  sender uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000 AND body ~ '[^[:space:]]'),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  read_at timestamptz
);
CREATE INDEX thread_history ON nv_chat.messages(thread_id,created_at,id);
CREATE INDEX sender_activity ON nv_chat.messages(sender,created_at);
CREATE TABLE nv_chat.blocks (
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  PRIMARY KEY (owner_id,blocked_id),
  CHECK (owner_id <> blocked_id)
);

ALTER TABLE nv_chat.threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE nv_chat.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE nv_chat.blocks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA nv_chat FROM PUBLIC, anon, authenticated, service_role;
CREATE POLICY participants ON nv_chat.threads FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) IN (starter,recipient));
CREATE POLICY participants ON nv_chat.messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM nv_chat.threads t WHERE t.id=messages.thread_id
    AND (SELECT auth.uid()) IN (t.starter,t.recipient)));
CREATE POLICY own_blocks ON nv_chat.blocks FOR SELECT TO authenticated
  USING ((SELECT auth.uid())=owner_id);

-- No recibe un identificador de remitente. Serializa las operaciones de cada pareja.
CREATE FUNCTION nv_chat.send_text(target uuid, content text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $send$
DECLARE
  me uuid := auth.uid();
  source_row public.profiles%ROWTYPE;
  dest_row public.profiles%ROWTYPE;
  convo nv_chat.threads%ROWTYPE;
  first_state text;
BEGIN
  IF me IS NULL OR target IS NULL OR me=target THEN RETURN 'unavailable'; END IF;
  IF content IS NULL OR char_length(content) NOT BETWEEN 1 AND 2000 OR content !~ '[^[:space:]]'
    THEN RETURN 'invalid'; END IF;
  PERFORM 1 FROM public.profiles WHERE id IN (me,target) ORDER BY id FOR UPDATE;
  SELECT * INTO source_row FROM public.profiles WHERE id=me;
  SELECT * INTO dest_row FROM public.profiles WHERE id=target;
  IF source_row.allow_messages IS NOT TRUE OR dest_row.allow_messages IS NOT TRUE
     OR EXISTS (SELECT 1 FROM nv_chat.blocks WHERE (owner_id=me AND blocked_id=target)
                 OR (owner_id=target AND blocked_id=me)) THEN RETURN 'unavailable'; END IF;

  SELECT * INTO convo FROM nv_chat.threads
    WHERE (starter=me AND recipient=target) OR (starter=target AND recipient=me) FOR UPDATE;
  IF FOUND THEN
    IF convo.state <> 'active' THEN RETURN 'unavailable'; END IF;
  ELSE
    IF dest_row.user_type <> 'professional' OR dest_row.profile_visibility <> 'public'
       OR (dest_row.contact_preference='professionals' AND source_row.user_type <> 'professional')
       THEN RETURN 'unavailable'; END IF;
    first_state := CASE WHEN source_row.user_type='professional'
      AND dest_row.contact_preference IN ('standard','professionals') THEN 'active' ELSE 'pending' END;
    IF first_state='pending' AND char_length(content)>500 THEN RETURN 'invalid'; END IF;
    IF (SELECT count(*) FROM nv_chat.threads WHERE starter=me
         AND created_at>now()-interval '1 hour') >= 10 THEN RETURN 'limited'; END IF;
  END IF;
  IF (SELECT count(*) FROM nv_chat.messages WHERE sender=me
       AND created_at>clock_timestamp()-interval '1 minute') >= 30 THEN RETURN 'limited'; END IF;
  IF convo.id IS NULL THEN
    INSERT INTO nv_chat.threads(starter,recipient,state) VALUES(me,target,first_state)
      RETURNING * INTO convo;
  END IF;
  INSERT INTO nv_chat.messages(thread_id,sender,body) VALUES(convo.id,me,content);
  RETURN convo.state;
END;
$send$;

CREATE FUNCTION nv_chat.respond(thread_key uuid, accept_request boolean)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $reply$
DECLARE
  me uuid := auth.uid();
  other_id uuid;
BEGIN
  IF me IS NULL OR accept_request IS NULL THEN RETURN false; END IF;
  SELECT starter INTO other_id FROM nv_chat.threads
    WHERE id=thread_key AND recipient=me AND state='pending';
  IF NOT FOUND THEN RETURN false; END IF;
  PERFORM 1 FROM public.profiles WHERE id IN (me,other_id) ORDER BY id FOR UPDATE;
  IF accept_request AND (
     NOT EXISTS (SELECT 1 FROM public.profiles r JOIN public.profiles s ON s.id=other_id
       WHERE r.id=me AND r.allow_messages AND s.allow_messages AND r.user_type='professional'
       AND r.profile_visibility='public' AND (r.contact_preference<>'professionals' OR s.user_type='professional'))
     OR EXISTS (SELECT 1 FROM nv_chat.blocks WHERE (owner_id=me AND blocked_id=other_id)
       OR (owner_id=other_id AND blocked_id=me))) THEN RETURN false; END IF;
  UPDATE nv_chat.threads SET state=CASE WHEN accept_request THEN 'active' ELSE 'declined' END
    WHERE id=thread_key AND recipient=me AND state='pending';
  RETURN FOUND;
END;
$reply$;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA nv_chat FROM PUBLIC, anon, authenticated, service_role;

DO $check$
BEGIN
  IF (SELECT count(*) FROM pg_class WHERE relnamespace='nv_chat'::regnamespace
      AND relkind='r' AND relrowsecurity) <> 3
     OR has_schema_privilege('authenticated','nv_chat','USAGE')
     OR has_schema_privilege('anon','nv_chat','USAGE')
     OR has_function_privilege('authenticated','nv_chat.send_text(uuid,text)','EXECUTE')
     OR has_function_privilege('authenticated','nv_chat.respond(uuid,boolean)','EXECUTE')
     OR has_function_privilege('anon','nv_chat.send_text(uuid,text)','EXECUTE')
     OR has_function_privilege('anon','nv_chat.respond(uuid,boolean)','EXECUTE')
  THEN RAISE EXCEPTION 'Revisar aislamiento de nv_chat.'; END IF;
END;
$check$;
COMMIT;

SELECT '013' AS migracion,
  (SELECT count(*) FROM pg_class WHERE relnamespace='nv_chat'::regnamespace AND relkind='r' AND relrowsecurity) AS tablas_rls,
  has_schema_privilege('authenticated','nv_chat','USAGE') AS acceso_directo,
  has_schema_privilege('anon','nv_chat','USAGE') AS acceso_anonimo,
  (SELECT count(*) FROM nv_chat.messages) AS mensajes;
