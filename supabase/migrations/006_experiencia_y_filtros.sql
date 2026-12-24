-- NextVoice 006. Ejecutar completo después de 005. No actualiza filas existentes.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = pg_catalog;
LOCK TABLE public.profiles IN ACCESS EXCLUSIVE MODE;

DO $check$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_class WHERE oid = 'public.profiles'::regclass
                 AND relrowsecurity AND NOT relforcerowsecurity)
     OR NOT EXISTS (SELECT 1 FROM pg_policy WHERE polrelid = 'public.profiles'::regclass
                    AND polname = 'nv_edit_self')
     OR has_table_privilege('anon','public.nv_professional_directory','SELECT')
     OR NOT has_table_privilege('authenticated','public.nv_professional_directory','SELECT')
     OR has_column_privilege('authenticated','public.profiles','user_type','UPDATE')
     OR has_any_column_privilege('authenticated','public.profiles','INSERT') THEN
    RAISE EXCEPTION '006 cancelada. Revisar la migración 005.';
  END IF;
END;
$check$;

ALTER TABLE public.profiles
  ADD COLUMN start_year smallint CHECK (start_year BETWEEN 1900 AND extract(year FROM current_date)),
  ADD COLUMN availability text CHECK (availability IN ('Disponible','Consultar','No disponible')),
  ADD COLUMN voice_sex text CHECK (voice_sex IN ('Masculino','Femenino')),
  ADD COLUMN voice_tones text[] NOT NULL DEFAULT '{}' CHECK (
    cardinality(voice_tones) <= 3 AND coalesce(array_ndims(voice_tones),1) = 1
    AND voice_tones <@ ARRAY['Agudo','Medio','Grave']),
  ADD COLUMN voice_ages text[] NOT NULL DEFAULT '{}' CHECK (
    cardinality(voice_ages) <= 4 AND coalesce(array_ndims(voice_ages),1) = 1
    AND voice_ages <@ ARRAY['Infantil','Juvenil','Adulta','Madura']),
  ADD COLUMN languages varchar(180),
  ADD COLUMN accents varchar(180),
  ADD COLUMN source_languages varchar(180),
  ADD COLUMN target_languages varchar(180),
  ADD COLUMN sound_skills text[] NOT NULL DEFAULT '{}' CHECK (
    cardinality(sound_skills) <= 4 AND coalesce(array_ndims(sound_skills),1) = 1
    AND sound_skills <@ ARRAY['Grabación','Edición','Mezcla','Posproducción']),
  ADD CONSTRAINT nv_professional_fields CHECK (user_type = 'professional' OR (
    start_year IS NULL AND availability IS NULL AND voice_sex IS NULL
    AND cardinality(voice_tones) = 0 AND cardinality(voice_ages) = 0
    AND languages IS NULL AND accents IS NULL AND source_languages IS NULL
    AND target_languages IS NULL AND cardinality(sound_skills) = 0));

GRANT UPDATE (start_year, availability, voice_sex, voice_tones, voice_ages,
              languages, accents, source_languages, target_languages, sound_skills)
  ON public.profiles TO authenticated;

-- Conservar la lista inicial de 005. El año exacto queda en la tabla privada.
CREATE OR REPLACE VIEW public.nv_professional_directory WITH (security_barrier = true) AS
SELECT p.id, p.username, p.full_name, p.avatar_url, p.bio,
       CASE WHEN p.show_location IS TRUE THEN p.location ELSE NULL::text END AS location,
       c.categories,
       CASE WHEN p.start_year IS NULL THEN NULL
            WHEN extract(year FROM current_date) - p.start_year >= 20 THEN 'Consolidado'
            WHEN extract(year FROM current_date) - p.start_year >= 5 THEN 'Profesional'
            ELSE 'Emergente' END AS experience,
       p.availability, p.languages,
       CASE WHEN c.categories && ARRAY['actor','locutor'] THEN p.voice_sex END AS voice_sex,
       CASE WHEN c.categories && ARRAY['actor','locutor'] THEN p.voice_tones ELSE '{}'::text[] END AS voice_tones,
       CASE WHEN c.categories && ARRAY['actor','locutor'] THEN p.voice_ages ELSE '{}'::text[] END AS voice_ages,
       CASE WHEN c.categories && ARRAY['actor','locutor'] THEN p.accents END AS accents,
       CASE WHEN c.categories && ARRAY['traductor','ajustador'] THEN p.source_languages END AS source_languages,
       CASE WHEN c.categories && ARRAY['traductor','ajustador'] THEN p.target_languages END AS target_languages,
       CASE WHEN 'tecnico' = ANY(c.categories) THEN p.sound_skills ELSE '{}'::text[] END AS sound_skills
FROM public.profiles p
CROSS JOIN LATERAL (
  SELECT ARRAY(SELECT pc.category FROM public.profile_categories pc
               WHERE pc.profile_id = p.id ORDER BY pc.category) AS categories
) c
WHERE p.user_type = 'professional' AND p.profile_visibility = 'public';

DO $test$
BEGIN
  IF has_any_column_privilege('anon','public.nv_professional_directory','SELECT')
     OR has_any_column_privilege('authenticated','public.nv_professional_directory','UPDATE,INSERT')
     OR NOT has_column_privilege('authenticated','public.profiles','start_year','UPDATE')
     OR EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid = 'public.nv_professional_directory'::regclass
                AND attname IN ('start_year','allow_messages','show_location') AND NOT attisdropped)
     OR EXISTS (SELECT 1 FROM public.nv_professional_directory d JOIN public.profiles p USING (id)
                WHERE p.user_type <> 'professional' OR p.profile_visibility <> 'public'
                   OR (NOT p.show_location AND d.location IS NOT NULL)) THEN
     RAISE EXCEPTION '006 cancelada. Revisar la privacidad del directorio.';
  END IF;
END;
$test$;
NOTIFY pgrst, 'reload schema';
COMMIT;

SELECT '006' AS migracion,
  has_column_privilege('authenticated','public.profiles','start_year','UPDATE') AS editar_anio,
  has_column_privilege('authenticated','public.nv_professional_directory','experience','SELECT') AS ver_nivel,
  has_any_column_privilege('anon','public.nv_professional_directory','SELECT') AS acceso_anonimo;
