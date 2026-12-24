-- NextVoice 004 | Corregir el alta sobre el esquema confirmado después de 003.
-- Ejecutar TODO el archivo en una sola sesión del SQL Editor de Supabase.
-- No modifica usuarios, perfiles existentes, RLS ni permisos.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = pg_catalog;

DO $check$
DECLARE
    fn oid := 'public.handle_new_user()'::regprocedure;
    src text;
    ddl text;
    expected constant text := $original$
DECLARE
    selected_user_type text;
    selected_category text;
    base_username text;
    final_username text;
BEGIN

    -- 1. Determinar modalidad de cuenta

    selected_user_type :=
        CASE
            WHEN lower(trim(coalesce(
                NEW.raw_user_meta_data ->> 'user_type', ''
            ))) IN ('professional', 'fan')
            THEN lower(trim(
                NEW.raw_user_meta_data ->> 'user_type'
            ))
            ELSE 'fan'
        END;


    -- 2. Preparar nombre de usuario

    base_username := lower(trim(coalesce(
        NEW.raw_user_meta_data ->> 'username', ''
    )));

    base_username := regexp_replace(
        base_username,
        '[^a-z0-9_]+',
        '_',
        'g'
    );

    base_username := btrim(base_username, '_');

    IF base_username = '' THEN
        base_username := 'user_' || left(NEW.id::text, 12);
    END IF;

    final_username := left(base_username, 40);


    -- 3. Crear perfil principal

    BEGIN

        INSERT INTO public.profiles (
            id,
            username,
            full_name,
            user_type,
            profile_visibility
        )
        VALUES (
            NEW.id,
            final_username,
            NULLIF(trim(
                NEW.raw_user_meta_data ->> 'full_name'
            ), ''),
            selected_user_type,
            CASE
                WHEN selected_user_type = 'professional'
                THEN 'public'
                ELSE 'private'
            END
        )
        ON CONFLICT (id) DO NOTHING;

    EXCEPTION
        WHEN unique_violation THEN

            final_username :=
                left(base_username, 27)
                || '_'
                || left(replace(NEW.id::text, '-', ''), 12);

            INSERT INTO public.profiles (
                id,
                username,
                full_name,
                user_type,
                profile_visibility
            )
            VALUES (
                NEW.id,
                final_username,
                NULLIF(trim(
                    NEW.raw_user_meta_data ->> 'full_name'
                ), ''),
                selected_user_type,
                CASE
                    WHEN selected_user_type = 'professional'
                    THEN 'public'
                    ELSE 'private'
                END
            )
            ON CONFLICT (id) DO NOTHING;

    END;


    -- 4. Crear perfil especializado

    IF selected_user_type = 'professional' THEN

        INSERT INTO public.professional_profiles (id)
        VALUES (NEW.id)
        ON CONFLICT (id) DO NOTHING;

    ELSE

        INSERT INTO public.fan_profiles (id)
        VALUES (NEW.id)
        ON CONFLICT (id) DO NOTHING;

    END IF;


    -- 5. Guardar categorías profesionales

    IF selected_user_type = 'professional'
       AND jsonb_typeof(
           NEW.raw_user_meta_data -> 'categories'
       ) = 'array'
    THEN

        FOR selected_category IN
            SELECT jsonb_array_elements_text(
                NEW.raw_user_meta_data -> 'categories'
            )
        LOOP

            IF selected_category IN (
                'actor',
                'locutor',
                'director',
                'organization',
                'tecnico',
                'traductor',
                'ajustador'
            ) THEN

                INSERT INTO public.profile_categories (
                    profile_id,
                    category
                )
                VALUES (
                    NEW.id,
                    selected_category
                )
                ON CONFLICT (profile_id, category)
                DO NOTHING;

            END IF;

        END LOOP;

    END IF;


    RETURN NEW;

END;
$original$;
    obsolete constant text := $obsolete$    -- 4. Crear perfil especializado

    IF selected_user_type = 'professional' THEN

        INSERT INTO public.professional_profiles (id)
        VALUES (NEW.id)
        ON CONFLICT (id) DO NOTHING;

    ELSE

        INSERT INTO public.fan_profiles (id)
        VALUES (NEW.id)
        ON CONFLICT (id) DO NOTHING;

    END IF;


    -- 5. Guardar categorías profesionales

$obsolete$;
    corrected constant text := replace(expected, obsolete, E'    -- 4. Guardar categorías profesionales\n\n');
BEGIN
    IF to_regclass('public.professional_profiles') IS NOT NULL
       OR to_regclass('public.fan_profiles') IS NOT NULL THEN
        RAISE EXCEPTION '004 cancelada. El esquema de perfiles ha cambiado.';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger
        WHERE tgrelid = 'auth.users'::regclass AND tgfoid = fn
          AND NOT tgisinternal AND tgenabled IN ('O','A')
          AND (tgtype & 5) = 5
    ) THEN
        RAISE EXCEPTION '004 cancelada. Revisar el trigger de alta de auth.users.';
    END IF;

    SELECT p.prosrc, pg_get_functiondef(p.oid)
      INTO STRICT src, ddl
      FROM pg_proc p
     WHERE p.oid = fn AND p.prosecdef AND p.prorettype = 'trigger'::regtype
       AND p.prolang = (SELECT oid FROM pg_language WHERE lanname = 'plpgsql')
       AND EXISTS (
           SELECT 1 FROM unnest(p.proconfig) AS cfg(setting)
           WHERE setting IN ('search_path=""','search_path=')
       );

    IF src = expected THEN
        -- Mantener la firma, el propietario, el contexto y el trigger existentes.
        EXECUTE replace(ddl, obsolete, E'    -- 4. Guardar categorías profesionales\n\n');
    ELSIF src IS DISTINCT FROM corrected THEN
        RAISE EXCEPTION '004 cancelada. La función actual difiere de la revisada después de 003.';
    END IF;

    IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE oid = fn AND prosrc = corrected)
       OR corrected LIKE '%public.professional_profiles%'
       OR corrected LIKE '%public.fan_profiles%' THEN
        RAISE EXCEPTION '004 cancelada. No se pudo confirmar la corrección.';
    END IF;
END;
$check$;

-- Ensayo aislado. LIKE no copia filas, claves foráneas, políticas ni triggers.
-- Los índices copiados permiten comprobar también los ON CONFLICT.
CREATE TEMP TABLE nv004_profiles
    (LIKE public.profiles INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)
    ON COMMIT DROP;
CREATE TEMP TABLE nv004_categories
    (LIKE public.profile_categories INCLUDING DEFAULTS INCLUDING CONSTRAINTS INCLUDING INDEXES)
    ON COMMIT DROP;
CREATE TEMP TABLE nv004_signups (id uuid, raw_user_meta_data jsonb) ON COMMIT DROP;

DO $test$
DECLARE
    test_body text;
BEGIN
    SELECT replace(replace(prosrc, 'public.profiles', 'pg_temp.nv004_profiles'),
                   'public.profile_categories', 'pg_temp.nv004_categories')
    INTO STRICT test_body
    FROM pg_proc WHERE oid = 'public.handle_new_user()'::regprocedure;
    IF strpos(test_body, 'public.') > 0 THEN
        RAISE EXCEPTION '004 cancelada. El ensayo debe estar aislado.';
    END IF;
    EXECUTE format('CREATE FUNCTION pg_temp.nv004_signup() RETURNS trigger LANGUAGE plpgsql AS %L', test_body);
END;
$test$;

CREATE TRIGGER nv004_after_signup AFTER INSERT ON pg_temp.nv004_signups
FOR EACH ROW EXECUTE FUNCTION pg_temp.nv004_signup();

INSERT INTO pg_temp.nv004_signups VALUES
('00000000-0000-4000-8000-000000000001',
 '{"username":"test_pro","user_type":"professional","categories":["actor","locutor","director","organization","tecnico","traductor","ajustador","tecnico","invalida"]}'),
('00000000-0000-4000-8000-000000000002',
 '{"username":"test_fan","user_type":"fan","categories":["tecnico"]}');

DO $results$
BEGIN
    IF (SELECT count(*) FROM pg_temp.nv004_profiles) <> 2
       OR NOT EXISTS (SELECT 1 FROM pg_temp.nv004_profiles
           WHERE username = 'test_fan' AND user_type = 'fan' AND profile_visibility = 'private')
       OR NOT EXISTS (SELECT 1 FROM pg_temp.nv004_profiles
           WHERE username = 'test_pro' AND user_type = 'professional' AND profile_visibility = 'public')
       OR (SELECT count(*) FROM pg_temp.nv004_categories) <> 7
       OR (SELECT count(DISTINCT category) FROM pg_temp.nv004_categories
           WHERE profile_id = '00000000-0000-4000-8000-000000000001'
           AND category IN ('actor','locutor','director','organization','tecnico','traductor','ajustador')) <> 7
    THEN
        RAISE EXCEPTION '004 cancelada. El ensayo de alta no pasó todas las comprobaciones.';
    END IF;
END;
$results$;

DROP TRIGGER nv004_after_signup ON pg_temp.nv004_signups;
DROP FUNCTION pg_temp.nv004_signup();
COMMIT;

SELECT '004' AS migracion, 'Ensayo temporal superado' AS resultado,
       strpos(prosrc, 'public.professional_profiles') = 0
       AND strpos(prosrc, 'public.fan_profiles') = 0 AS sin_referencias_obsoletas
FROM pg_catalog.pg_proc WHERE oid = 'public.handle_new_user()'::regprocedure;
