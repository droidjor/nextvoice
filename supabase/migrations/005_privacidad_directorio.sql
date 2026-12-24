-- NextVoice 005. Aplicar una sola vez, después de 004, con el SQL Editor de Supabase.
-- Alcance: tablas de perfiles y categorías, vista de lectura para el directorio.
-- No abre acceso a visitantes ni cambia filas existentes.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = pg_catalog;
LOCK TABLE public.profiles, public.profile_categories IN ACCESS EXCLUSIVE MODE;

DO $pre$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p JOIN pg_trigger t ON t.tgfoid = p.oid
    WHERE p.oid = 'public.handle_new_user()'::regprocedure
      AND t.tgrelid = 'auth.users'::regclass AND t.tgenabled IN ('O','A')
      AND (t.tgtype & 5) = 5 AND p.prosecdef
      AND strpos(p.prosrc, 'public.professional_profiles') = 0
      AND strpos(p.prosrc, 'public.fan_profiles') = 0
      AND strpos(p.prosrc, 'public.profile_categories') > 0
      AND p.proowner = (SELECT oid FROM pg_roles WHERE rolname = current_user)
  ) THEN
    RAISE EXCEPTION '005 cancelada. Revisar la 004 y el propietario de handle_new_user().';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_class c
    WHERE c.oid IN ('public.profiles'::regclass, 'public.profile_categories'::regclass)
      AND (NOT c.relrowsecurity OR c.relforcerowsecurity OR
           c.relowner <> (SELECT oid FROM pg_roles WHERE rolname = current_user))
  ) THEN
    RAISE EXCEPTION '005 cancelada. Revisar propietario y RLS de ambas tablas.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_roles WHERE rolname IN ('anon','authenticated')
      AND (rolbypassrls OR rolsuper OR pg_has_role(oid,current_user::regrole::oid,'MEMBER'))
  ) THEN
    RAISE EXCEPTION '005 cancelada. Revisar roles privilegiados.';
  END IF;
  IF (SELECT count(*) FROM pg_policy
      WHERE polrelid IN ('public.profiles'::regclass, 'public.profile_categories'::regclass)) <> 8 THEN
    RAISE EXCEPTION '005 cancelada. Las políticas no coinciden con la revisión inicial.';
  END IF;
END;
$pre$;

-- Los ocho nombres exactos evitan borrar políticas desconocidas.
DROP POLICY "Users can insert own profile" ON public.profiles;
DROP POLICY "Anyone can view public professional profiles" ON public.profiles;
DROP POLICY "Users can view own profile" ON public.profiles;
DROP POLICY "Users can update own profile" ON public.profiles;
DROP POLICY "Users can delete own categories" ON public.profile_categories;
DROP POLICY "Users can add own categories" ON public.profile_categories;
DROP POLICY "Users can view own categories" ON public.profile_categories;
DROP POLICY "Anyone can view public categories" ON public.profile_categories;

REVOKE ALL PRIVILEGES ON TABLE public.profiles, public.profile_categories
  FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (username, full_name, avatar_url, bio, location,
              profile_visibility, show_location, allow_messages)
  ON public.profiles TO authenticated;
GRANT SELECT, DELETE ON public.profile_categories TO authenticated;
GRANT INSERT (profile_id, category) ON public.profile_categories TO authenticated;

-- Solo afecta a nuevas altas. Respetar la opción elegida por los usuarios actuales.
ALTER TABLE public.profiles ALTER COLUMN show_location SET DEFAULT false;

CREATE POLICY nv_read_self ON public.profiles FOR SELECT TO authenticated
  USING (id = (SELECT auth.uid()));
CREATE POLICY nv_edit_self ON public.profiles FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()) AND
    (profile_visibility = 'private' OR
     (user_type = 'professional' AND profile_visibility = 'public')));

CREATE POLICY nv_read_categories ON public.profile_categories FOR SELECT TO authenticated
  USING (profile_id = (SELECT auth.uid()));
CREATE POLICY nv_add_categories ON public.profile_categories FOR INSERT TO authenticated
  WITH CHECK (profile_id = (SELECT auth.uid()) AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.user_type = 'professional'
  ));
CREATE POLICY nv_remove_categories ON public.profile_categories FOR DELETE TO authenticated
  USING (profile_id = (SELECT auth.uid()));

-- Vista con privilegios del propietario intencionadamente: las tablas base solo
-- admiten lectura propia. Filtrar aquí las filas y columnas para terceros.
-- CREATE VIEW (sin OR REPLACE) cancela si existe otro objeto con el mismo nombre.
CREATE VIEW public.nv_professional_directory WITH (security_barrier = true) AS
SELECT p.id, p.username, p.full_name, p.avatar_url, p.bio,
       CASE WHEN p.show_location IS TRUE THEN p.location ELSE NULL::text END AS location,
       ARRAY(SELECT pc.category FROM public.profile_categories pc
             WHERE pc.profile_id = p.id ORDER BY pc.category) AS categories
FROM public.profiles p
WHERE p.user_type = 'professional' AND p.profile_visibility = 'public';

REVOKE ALL PRIVILEGES ON public.nv_professional_directory FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.nv_professional_directory TO authenticated;

DO $verify$
DECLARE
  obj oid;
BEGIN
  FOREACH obj IN ARRAY ARRAY['public.profiles'::regclass::oid,
                             'public.profile_categories'::regclass::oid,
                             'public.nv_professional_directory'::regclass::oid]
  LOOP
    IF has_any_column_privilege('anon',obj,'SELECT,INSERT,UPDATE,REFERENCES')
       OR has_table_privilege('anon',obj,'DELETE,TRUNCATE,TRIGGER')
       OR has_table_privilege('authenticated',obj,'TRUNCATE,TRIGGER')
       OR NOT has_table_privilege('authenticated',obj,'SELECT') THEN
      RAISE EXCEPTION '005 cancelada. Revisar permisos heredados en %.', obj::regclass;
    END IF;
  END LOOP;
  IF has_any_column_privilege('authenticated','public.profiles','INSERT')
     OR has_table_privilege('authenticated','public.profiles','DELETE')
     OR has_any_column_privilege('authenticated','public.profile_categories','UPDATE')
     OR has_column_privilege('authenticated','public.profile_categories','id','INSERT')
     OR has_column_privilege('authenticated','public.profile_categories','created_at','INSERT')
     OR has_any_column_privilege('authenticated','public.nv_professional_directory','INSERT,UPDATE')
     OR has_table_privilege('authenticated','public.nv_professional_directory','DELETE')
     OR EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = 'public.profiles'::regclass AND a.attnum > 0 AND NOT a.attisdropped
          AND has_column_privilege('authenticated',a.attrelid,a.attnum,'UPDATE')
              IS DISTINCT FROM (a.attname IN ('username','full_name','avatar_url','bio',
                'location','profile_visibility','show_location','allow_messages'))
     ) THEN
    RAISE EXCEPTION '005 cancelada. Los privilegios efectivos difieren de los previstos.';
  END IF;
  IF EXISTS (
    SELECT 1 FROM public.nv_professional_directory d JOIN public.profiles p USING (id)
    WHERE p.user_type IS DISTINCT FROM 'professional'
       OR p.profile_visibility IS DISTINCT FROM 'public'
       OR (p.show_location IS NOT TRUE AND d.location IS NOT NULL)
  ) THEN
    RAISE EXCEPTION '005 cancelada. Falló la comprobación de visibilidad.';
  END IF;
END;
$verify$;
NOTIFY pgrst, 'reload schema';
COMMIT;

SELECT has_table_privilege('authenticated','public.nv_professional_directory','SELECT') AS directorio_con_sesion,
       has_table_privilege('anon','public.nv_professional_directory','SELECT') AS directorio_anonimo,
       has_column_privilege('authenticated','public.profiles','user_type','UPDATE') AS puede_cambiar_tipo,
       has_any_column_privilege('authenticated','public.profiles','INSERT') AS puede_insertar_perfil;
