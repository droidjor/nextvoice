-- Solo lectura. Ejecutar completo en el editor SQL de pruebas con las dos cuentas ficticias.
BEGIN READ ONLY;
DO $setup$
DECLARE
  fan_id uuid;
  pro_id uuid;
  visible boolean;
BEGIN
  SELECT id INTO STRICT fan_id FROM public.profiles
    WHERE username = 'fv06voz' AND user_type = 'fan';
  SELECT id, profile_visibility = 'public' INTO STRICT pro_id, visible
    FROM public.profiles WHERE username = 'nv06voz' AND user_type = 'professional'
    AND NOT show_location AND location = 'VillaEnsayo' AND start_year = 2024;
  IF NOT EXISTS (SELECT 1 FROM public.profile_categories WHERE profile_id = pro_id AND category = 'actor') THEN
    RAISE EXCEPTION 'Falta la categoría de actor de prueba';
  END IF;
  PERFORM set_config('nvtest.pro', pro_id::text, true);
  PERFORM set_config('nvtest.visible', visible::text, true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub',fan_id,'role','authenticated')::text, true);
EXCEPTION WHEN no_data_found THEN
  RAISE EXCEPTION 'Revisa las dos cuentas y los valores de la guía de fase 06';
END;
$setup$;
SET LOCAL ROLE authenticated;
WITH target AS (SELECT current_setting('nvtest.pro')::uuid AS id,
                       current_setting('nvtest.visible')::boolean AS visible)
SELECT
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND username = 'fv06voz') AS sesion_correcta,
  NOT EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = t.id) AS perfil_ajeno_protegido,
  NOT EXISTS (SELECT 1 FROM public.profile_categories c WHERE c.profile_id = t.id) AS categorias_base_protegidas,
  (SELECT count(*) FROM public.nv_professional_directory d WHERE d.id = t.id)
    = CASE WHEN t.visible THEN 1 ELSE 0 END AS visibilidad_correcta,
  NOT EXISTS (SELECT 1 FROM public.nv_professional_directory d WHERE d.id = t.id
    AND (d.location IS NOT NULL OR d.experience IS NULL)) AS ubicacion_y_nivel_correctos,
  NOT EXISTS (SELECT 1 FROM public.nv_professional_directory WHERE id = auth.uid()) AS fan_fuera_del_directorio,
  NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public'
    AND table_name = 'nv_professional_directory' AND column_name = 'start_year') AS anio_oculto,
  NOT has_any_column_privilege('anon','public.nv_professional_directory','SELECT') AS sin_lectura_anonima
FROM target t;
ROLLBACK;
