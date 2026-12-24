-- NextVoice. Ejecutar ENTERO en SQL Editor de pruebas. No sustituir ROLLBACK.
BEGIN;
SET LOCAL lock_timeout = '3s';

DO $prepare$
DECLARE
  pro uuid;
  fan uuid;
BEGIN
  SELECT id INTO STRICT pro FROM public.profiles
    WHERE username = 'nv06voz' AND user_type = 'professional'
      AND profile_visibility = 'private' AND NOT show_location
      AND location = 'VillaEnsayo' AND start_year = 2024;
  SELECT id INTO STRICT fan FROM public.profiles
    WHERE username = 'fv06voz' AND user_type = 'fan' AND profile_visibility = 'private';
  IF pro = fan OR NOT EXISTS (
    SELECT 1 FROM public.profile_categories WHERE profile_id = pro AND category = 'actor'
  ) OR EXISTS (
    SELECT 1 FROM public.profile_categories WHERE profile_id IN (pro, fan) AND category = 'director'
  ) THEN
    RAISE EXCEPTION 'Revisa las especialidades de las cuentas de prueba.';
  END IF;
  PERFORM set_config('nvtest.pro', pro::text, true);
  PERFORM set_config('nvtest.fan', fan::text, true);
EXCEPTION WHEN no_data_found THEN
  RAISE EXCEPTION 'Revisa las dos cuentas de prueba, la visibilidad privada y los datos de Voz Prueba.';
END;
$prepare$;

SET LOCAL ROLE authenticated;
DO $checks$
DECLARE
  pro uuid := current_setting('nvtest.pro')::uuid;
  fan uuid := current_setting('nvtest.fan')::uuid;
  actor_id uuid;
  other_id uuid;
  n integer;
  denied boolean;
BEGIN
  FOREACH actor_id IN ARRAY ARRAY[fan, pro] LOOP
    other_id := CASE WHEN actor_id = fan THEN pro ELSE fan END;
    PERFORM set_config('request.jwt.claims',
        json_build_object('sub',actor_id,'role','authenticated')::text,true);
    IF current_user <> 'authenticated' OR auth.uid() IS DISTINCT FROM actor_id THEN
      RAISE EXCEPTION 'Sesión de prueba incorrecta.';
    END IF;

    -- Control positivo. Cada usuario debe poder editar su propia fila.
    UPDATE public.profiles SET bio = 'Control temporal 06' WHERE id = actor_id;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n <> 1 THEN RAISE EXCEPTION 'Falló la edición propia.'; END IF;

    UPDATE public.profiles SET bio = 'Prueba cruzada 06' WHERE id = other_id;
    IF FOUND THEN RAISE EXCEPTION 'Se permitió modificar un perfil ajeno.'; END IF;

    -- Elegimos una categoría válida y ausente para evitar falsos positivos por duplicidad.
    denied := false;
    BEGIN
      INSERT INTO public.profile_categories(profile_id, category) VALUES (other_id,'director');
    EXCEPTION WHEN insufficient_privilege THEN
      denied := true;
    END;
    IF NOT denied THEN RAISE EXCEPTION 'Se permitió añadir una categoría ajena.'; END IF;

    IF actor_id = fan THEN
      DELETE FROM public.profile_categories WHERE profile_id = pro AND category = 'actor';
      IF FOUND THEN RAISE EXCEPTION 'Se permitió eliminar una categoría ajena.'; END IF;
    ELSE
      INSERT INTO public.profile_categories(profile_id,category) VALUES (pro,'director');
      DELETE FROM public.profile_categories WHERE profile_id = pro AND category = 'director';
      IF NOT FOUND THEN RAISE EXCEPTION 'Falló el control de categorías propias.'; END IF;
    END IF;
  END LOOP;
  PERFORM set_config('nvtest.ok','true',true);
END;
$checks$;

SELECT '06' AS fase, 'Escritura entre cuentas comprobada' AS resultado
WHERE current_setting('nvtest.ok',true) = 'true';
ROLLBACK;
