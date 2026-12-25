import { readFileSync } from "node:fs";

const migration = readFileSync(new URL("../supabase/migrations/007_demos_privadas.sql", import.meta.url), "utf8");
const check = `-- Fragmento para scripts/ensayo-007.mjs. Solo en una transacción con tabla recién creada.
DO $fixtures$
DECLARE
  pro uuid;
  fan uuid;
BEGIN
  SELECT id INTO STRICT pro FROM public.profiles WHERE username='nv06voz'
    AND user_type='professional' AND location='VillaEnsayo' AND start_year=2024;
  SELECT id INTO STRICT fan FROM public.profiles WHERE username='fv06voz' AND user_type='fan';
  PERFORM set_config('nvtest.pro',pro::text,true);
  PERFORM set_config('nvtest.fan',fan::text,true);
  PERFORM set_config('request.jwt.claims',json_build_object('role','authenticated','sub',pro)::text,true);
EXCEPTION WHEN no_data_found THEN
  RAISE EXCEPTION 'Revisar nv06voz, fv06voz y datos ficticios de la fase 06.';
END;
$fixtures$;

SET LOCAL ROLE service_role;
DO $reserve$
DECLARE
  pro uuid := current_setting('nvtest.pro')::uuid;
  fan uuid := current_setting('nvtest.fan')::uuid;
BEGIN
  BEGIN
    INSERT INTO public.voice_demos(profile_id,title,duration_ms,size_bytes)
      VALUES (fan,'Ensayo',20000,1000);
    RAISE EXCEPTION 'Alta de aficionado inesperada.';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO public.voice_demos(profile_id,title,duration_ms,size_bytes)
      VALUES (pro,'Demasiado larga',30001,1000);
    RAISE EXCEPTION 'Duración no limitada.';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO public.voice_demos(profile_id,title,duration_ms,size_bytes)
      VALUES (pro,'Demasiado grande',1000,3145729);
    RAISE EXCEPTION 'Tamaño no limitado.';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  INSERT INTO public.voice_demos(profile_id,title,duration_ms,size_bytes)
    VALUES (pro,'Ensayo 007',30000,3145728);
  BEGIN
    INSERT INTO public.voice_demos(profile_id,title,duration_ms,size_bytes)
      VALUES (pro,'Duplicada',1000,1000);
    RAISE EXCEPTION 'Se admitieron dos demos.';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
END;
$reserve$;
RESET ROLE;

SET LOCAL ROLE authenticated;
DO $owner$
BEGIN
  IF auth.uid() IS DISTINCT FROM current_setting('nvtest.pro')::uuid
     OR NOT EXISTS (SELECT 1 FROM public.voice_demos WHERE profile_id=auth.uid() AND status='pending')
  THEN RAISE EXCEPTION 'La reserva propia no es visible.'; END IF;
  UPDATE public.profiles SET profile_visibility='public' WHERE id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'No se pudo simular el perfil público.'; END IF;
  BEGIN
    UPDATE public.voice_demos SET status='published' WHERE profile_id=auth.uid();
    RAISE EXCEPTION 'Se permitió publicar directamente desde el cliente.';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END;
$owner$;
RESET ROLE;

SET LOCAL ROLE service_role;
UPDATE public.voice_demos SET status='private' WHERE profile_id=current_setting('nvtest.pro')::uuid;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $visitor$
BEGIN
  PERFORM set_config('request.jwt.claims',json_build_object('role','authenticated','sub',current_setting('nvtest.fan'))::text,true);
  IF auth.uid() IS DISTINCT FROM current_setting('nvtest.fan')::uuid
     OR NOT EXISTS (SELECT 1 FROM public.nv_professional_directory WHERE id=current_setting('nvtest.pro')::uuid)
     OR EXISTS (SELECT 1 FROM public.voice_demos)
  THEN RAISE EXCEPTION 'Revisar acceso de visitante a demo privada.'; END IF;
END;
$visitor$;
RESET ROLE;

SET LOCAL ROLE service_role;
UPDATE public.voice_demos SET status='published' WHERE profile_id=current_setting('nvtest.pro')::uuid;
RESET ROLE;
SET LOCAL ROLE authenticated;
DO $visibility$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.voice_demos WHERE profile_id=current_setting('nvtest.pro')::uuid
                 AND status='published') THEN RAISE EXCEPTION 'El visitante no ve la demo publicada.'; END IF;
  PERFORM set_config('request.jwt.claims',json_build_object('role','authenticated','sub',current_setting('nvtest.pro'))::text,true);
  UPDATE public.profiles SET profile_visibility='private' WHERE id=auth.uid();
  IF NOT FOUND THEN RAISE EXCEPTION 'No se pudo simular el perfil privado.'; END IF;
  PERFORM set_config('request.jwt.claims',json_build_object('role','authenticated','sub',current_setting('nvtest.fan'))::text,true);
  IF EXISTS (SELECT 1 FROM public.voice_demos) THEN RAISE EXCEPTION 'Demo visible con perfil privado.'; END IF;
END;
$visibility$;
RESET ROLE;
SELECT '007' AS migracion, 'Ensayo de metadatos superado' AS resultado;
`;
const sql = migration.replace(/^COMMIT;\s*$/m, "");
if (sql === migration || !/^BEGIN;$/m.test(sql) || /\b(COMMIT|ROLLBACK)\b/i.test(sql + check)) {
  throw new Error("No se pudo aislar el ensayo de la 007.");
}
console.log(sql.trimEnd() + "\n" + check.trimEnd() + "\nROLLBACK;");
