-- 11A. Las asociaciones dependen de favoritos del mismo titular.
BEGIN;
SET LOCAL lock_timeout='4s';
SET LOCAL search_path=pg_catalog;
CREATE TABLE public.casting_folders (
 owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
 id uuid NOT NULL DEFAULT gen_random_uuid(),
 name text NOT NULL CHECK (name=btrim(name) AND char_length(name) BETWEEN 1 AND 60
   AND name ~ '[^[:space:]]' AND name !~ '[[:cntrl:]]'),
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (owner_id,id)
);
CREATE UNIQUE INDEX casting_folder_name ON public.casting_folders(owner_id,lower(name));
CREATE TABLE public.casting_items (
 owner_id uuid NOT NULL DEFAULT auth.uid(),
 folder_id uuid NOT NULL,
 id uuid NOT NULL DEFAULT gen_random_uuid(),
 professional_id uuid,
 demo_id uuid,
 PRIMARY KEY (owner_id,id),
 CHECK (num_nonnulls(professional_id,demo_id)=1),
 FOREIGN KEY (owner_id,folder_id) REFERENCES public.casting_folders(owner_id,id) ON DELETE CASCADE,
 FOREIGN KEY (owner_id,professional_id) REFERENCES public.saved_professionals(owner_id,professional_id) ON DELETE CASCADE,
 FOREIGN KEY (owner_id,demo_id) REFERENCES public.saved_demos(owner_id,demo_id) ON DELETE CASCADE,
 UNIQUE(owner_id,folder_id,professional_id),
 UNIQUE(owner_id,folder_id,demo_id)
);
CREATE INDEX casting_people_marker ON public.casting_items(owner_id,professional_id);
CREATE INDEX casting_demo_marker ON public.casting_items(owner_id,demo_id);
ALTER TABLE public.casting_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.casting_items ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.casting_folders,public.casting_items FROM PUBLIC,anon,authenticated,service_role;
GRANT SELECT,DELETE ON public.casting_folders,public.casting_items TO authenticated;
GRANT INSERT(name),UPDATE(name) ON public.casting_folders TO authenticated;
GRANT INSERT(folder_id,professional_id,demo_id) ON public.casting_items TO authenticated;
CREATE POLICY casting_folder_owner ON public.casting_folders FOR ALL TO authenticated
 USING (owner_id=(SELECT auth.uid())) WITH CHECK (owner_id=(SELECT auth.uid()));
CREATE POLICY casting_read ON public.casting_items FOR SELECT TO authenticated
 USING (owner_id=(SELECT auth.uid()));
CREATE POLICY casting_remove ON public.casting_items FOR DELETE TO authenticated
 USING (owner_id=(SELECT auth.uid()));
CREATE POLICY casting_add ON public.casting_items FOR INSERT TO authenticated
 WITH CHECK (owner_id=(SELECT auth.uid()) AND
 EXISTS (SELECT FROM public.casting_folders f WHERE f.owner_id=(SELECT auth.uid()) AND f.id=casting_items.folder_id)
 AND ((professional_id IS NOT NULL AND EXISTS (SELECT FROM public.nv_professional_directory p
         WHERE p.id=casting_items.professional_id))
   OR (demo_id IS NOT NULL AND EXISTS (SELECT FROM public.voice_demos d
         JOIN public.nv_professional_directory p ON p.id=d.profile_id
         WHERE d.id=casting_items.demo_id AND d.status='published'))));
DO $check$
DECLARE rel regclass;
BEGIN
 FOREACH rel IN ARRAY ARRAY['public.casting_folders'::regclass,'public.casting_items'::regclass] LOOP
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid=rel)
   OR has_any_column_privilege('anon',rel,'SELECT,INSERT,UPDATE') OR has_table_privilege('anon',rel,'DELETE')
   OR has_column_privilege('authenticated',rel,'owner_id','INSERT,UPDATE')
   OR has_column_privilege('authenticated',rel,'id','INSERT,UPDATE')
  THEN RAISE EXCEPTION 'Revisar permisos de %',rel; END IF;
 END LOOP;
END;
$check$;
NOTIFY pgrst,'reload schema';
COMMIT;
SELECT '019' AS migracion,count(*) FILTER(WHERE relrowsecurity) AS tablas_rls,
 bool_or(has_column_privilege('authenticated',oid,'owner_id','INSERT,UPDATE')) AS elegir_titular,
 bool_or(has_any_column_privilege('anon',oid,'SELECT')) AS lectura_anonima
 FROM pg_class WHERE oid IN ('public.casting_folders'::regclass,'public.casting_items'::regclass);
