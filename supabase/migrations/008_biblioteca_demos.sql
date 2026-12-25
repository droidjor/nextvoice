-- 08H. Ejecutar completo una sola vez. Detén la aplicación mientras actualizas.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;

-- La restricción anterior garantiza una sola fila por perfil antes del cambio.
-- Si no existe se cancela la transacción completa.
ALTER TABLE public.voice_demos
  ADD COLUMN slot smallint NOT NULL DEFAULT 1,
  ADD CONSTRAINT nv_demo_slot_range CHECK (slot BETWEEN 1 AND 4),
  ADD CONSTRAINT nv_demo_profile_slot UNIQUE (profile_id, slot),
  DROP CONSTRAINT nv_one_demo_per_profile;

-- Las filas previas conservan su id y ocupan el primer hueco.
-- Las altas nuevas deben indicar el hueco explícitamente.
ALTER TABLE public.voice_demos ALTER COLUMN slot DROP DEFAULT;
GRANT INSERT (slot) ON public.voice_demos TO service_role;

DO $check$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'public.voice_demos'::regclass AND relrowsecurity)
    OR NOT EXISTS (SELECT 1 FROM pg_policy WHERE polrelid = 'public.voice_demos'::regclass AND polname = 'nv_demo_read')
    OR has_any_column_privilege('anon','public.voice_demos','SELECT,INSERT,UPDATE')
    OR has_table_privilege('anon','public.voice_demos','DELETE')
    OR has_any_column_privilege('authenticated','public.voice_demos','INSERT,UPDATE')
    OR has_table_privilege('authenticated','public.voice_demos','DELETE')
    OR NOT has_column_privilege('authenticated','public.voice_demos','slot','SELECT')
    OR NOT has_column_privilege('service_role','public.voice_demos','slot','INSERT')
    OR EXISTS (SELECT 1 FROM public.voice_demos WHERE slot <> 1)
  THEN RAISE EXCEPTION 'Revisa la migración 007 y los permisos antes de continuar.';
  END IF;
END;
$check$;

-- Comprueba ambos límites y la unicidad sin tocar perfiles, demos ni Storage.
CREATE TEMP TABLE nv_slots_test (LIKE public.voice_demos INCLUDING CONSTRAINTS INCLUDING INDEXES INCLUDING DEFAULTS) ON COMMIT DROP;
DO $test$
DECLARE
  owner_id uuid := gen_random_uuid();
  n integer;
BEGIN
  FOREACH n IN ARRAY ARRAY[1,2,3,4,0,5,2] LOOP
    BEGIN
      INSERT INTO pg_temp.nv_slots_test (profile_id,slot,title,duration_ms,size_bytes)
        VALUES (owner_id,n,'Prueba',1000,100);
      IF n IN (0,5) OR (SELECT count(*) FROM pg_temp.nv_slots_test) > 4 THEN
        RAISE EXCEPTION 'No se aplicó el límite de cuatro demos.';
      END IF;
    EXCEPTION
      WHEN check_violation THEN IF n NOT IN (0,5) THEN RAISE; END IF;
      WHEN unique_violation THEN IF n <> 2 THEN RAISE; END IF;
    END;
  END LOOP;
  INSERT INTO pg_temp.nv_slots_test (profile_id,slot,title,duration_ms,size_bytes)
    VALUES (gen_random_uuid(),1,'Segundo perfil',1000,100);
  IF (SELECT count(*) FROM pg_temp.nv_slots_test) <> 5 THEN
    RAISE EXCEPTION 'No se validó la capacidad por perfil.';
  END IF;
END;
$test$;

NOTIFY pgrst, 'reload schema';
COMMIT;

SELECT '008' AS migracion, relrowsecurity AS rls_activado,
  (SELECT count(*) FROM pg_constraint WHERE conrelid=c.oid
    AND conname IN ('nv_demo_slot_range','nv_demo_profile_slot') AND convalidated) = 2 AS limites_activos,
  has_column_privilege('service_role',c.oid,'slot','INSERT') AS reserva_servidor,
  has_any_column_privilege('authenticated',c.oid,'INSERT') AS insercion_directa
FROM pg_class c WHERE c.oid='public.voice_demos'::regclass;
