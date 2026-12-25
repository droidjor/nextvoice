-- 09D. Ejecutar una vez tras el ensayo. Perfiles independientes de las demos.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;

CREATE TABLE public.saved_professionals (
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, professional_id),
  CHECK (owner_id <> professional_id)
);
CREATE INDEX nv_saved_professionals_target ON public.saved_professionals (professional_id);
ALTER TABLE public.saved_professionals ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.saved_professionals FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, DELETE ON public.saved_professionals TO authenticated;
GRANT INSERT (professional_id) ON public.saved_professionals TO authenticated;

CREATE POLICY nv_people_read ON public.saved_professionals FOR SELECT TO authenticated
  USING (owner_id = (SELECT auth.uid()));
CREATE POLICY nv_people_remove ON public.saved_professionals FOR DELETE TO authenticated
  USING (owner_id = (SELECT auth.uid()));
CREATE POLICY nv_people_add ON public.saved_professionals FOR INSERT TO authenticated
  WITH CHECK (
    owner_id = (SELECT auth.uid()) AND EXISTS (
      SELECT 1 FROM public.nv_professional_directory p
      WHERE p.id = saved_professionals.professional_id
    )
  );

DO $permissions$
BEGIN
  IF has_any_column_privilege('anon','public.saved_professionals','SELECT,INSERT,UPDATE')
     OR has_table_privilege('anon','public.saved_professionals','DELETE')
     OR has_any_column_privilege('authenticated','public.saved_professionals','UPDATE')
     OR has_column_privilege('authenticated','public.saved_professionals','owner_id','INSERT')
     OR has_column_privilege('authenticated','public.saved_professionals','saved_at','INSERT')
     OR NOT has_column_privilege('authenticated','public.saved_professionals','professional_id','INSERT')
     OR NOT has_table_privilege('authenticated','public.saved_professionals','SELECT')
     OR NOT has_table_privilege('authenticated','public.saved_professionals','DELETE')
     OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.saved_professionals'::regclass AND relrowsecurity)
  THEN RAISE EXCEPTION 'Revisar permisos de marcadores.'; END IF;
END;
$permissions$;

NOTIFY pgrst, 'reload schema';
COMMIT;

SELECT '011' AS migracion, relrowsecurity AS rls_activado,
  has_column_privilege('authenticated',oid,'professional_id','INSERT') AS puede_guardar,
  has_column_privilege('authenticated',oid,'owner_id','INSERT') AS puede_elegir_titular,
  has_any_column_privilege('anon',oid,'SELECT') AS lectura_anonima
FROM pg_class WHERE oid='public.saved_professionals'::regclass;
