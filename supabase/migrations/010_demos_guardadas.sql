-- 09A. Ejecutar una vez tras el ensayo. Solo marcadores, nunca copias de audio.
BEGIN;
SET LOCAL lock_timeout = '4s';
SET LOCAL search_path = pg_catalog;

CREATE TABLE public.saved_demos (
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  demo_id uuid NOT NULL REFERENCES public.voice_demos(id) ON DELETE CASCADE,
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, demo_id)
);
CREATE INDEX nv_saved_demos_target ON public.saved_demos (demo_id);
ALTER TABLE public.saved_demos ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.saved_demos FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, DELETE ON public.saved_demos TO authenticated;
GRANT INSERT (demo_id) ON public.saved_demos TO authenticated;

CREATE POLICY nv_saved_read ON public.saved_demos FOR SELECT TO authenticated
  USING (owner_id = (SELECT auth.uid()));
CREATE POLICY nv_saved_remove ON public.saved_demos FOR DELETE TO authenticated
  USING (owner_id = (SELECT auth.uid()));
CREATE POLICY nv_saved_add ON public.saved_demos FOR INSERT TO authenticated
  WITH CHECK (
    owner_id = (SELECT auth.uid()) AND EXISTS (
      SELECT 1 FROM public.voice_demos d
      JOIN public.nv_professional_directory p ON p.id = d.profile_id
      WHERE d.id = saved_demos.demo_id AND d.status = 'published'
    )
  );

DO $permissions$
BEGIN
  IF has_any_column_privilege('anon','public.saved_demos','SELECT,INSERT,UPDATE')
     OR has_table_privilege('anon','public.saved_demos','DELETE')
     OR has_any_column_privilege('authenticated','public.saved_demos','UPDATE')
     OR has_column_privilege('authenticated','public.saved_demos','owner_id','INSERT')
     OR has_column_privilege('authenticated','public.saved_demos','saved_at','INSERT')
     OR NOT has_column_privilege('authenticated','public.saved_demos','demo_id','INSERT')
     OR NOT has_table_privilege('authenticated','public.saved_demos','SELECT')
     OR NOT has_table_privilege('authenticated','public.saved_demos','DELETE')
     OR NOT EXISTS (SELECT 1 FROM pg_class WHERE oid='public.saved_demos'::regclass AND relrowsecurity)
  THEN RAISE EXCEPTION 'Revisar permisos de marcadores.'; END IF;
END;
$permissions$;

NOTIFY pgrst, 'reload schema';
COMMIT;

SELECT '010' AS migracion, relrowsecurity AS rls_activado,
  has_column_privilege('authenticated',oid,'demo_id','INSERT') AS puede_guardar,
  has_column_privilege('authenticated',oid,'owner_id','INSERT') AS puede_elegir_titular,
  has_any_column_privilege('anon',oid,'SELECT') AS lectura_anonima
FROM pg_class WHERE oid='public.saved_demos'::regclass;
