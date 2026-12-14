BEGIN;

-- =========================================================
-- NEXTVOICE
-- MIGRACION 002: PERFILES COMPLETOS
-- =========================================================
-- Conserva los usuarios existentes.
-- Conserva location.
-- No modifica Supabase Auth.
-- Permite cambiar de modalidad.
-- Protege los perfiles privados.
-- Expone exclusivamente profesionales publicados.
-- =========================================================


-- =========================================================
-- 1. COMPLETAR PROFILES
-- =========================================================

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS city text;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS region text;

ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT false;


DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'public.profiles'::regclass
          AND conname = 'profiles_public_professional_check'
    ) THEN
        ALTER TABLE public.profiles
        ADD CONSTRAINT profiles_public_professional_check
        CHECK (
            is_public = false
            OR user_type IS NOT DISTINCT FROM 'professional'
        );
    END IF;
END;
$$;


CREATE INDEX IF NOT EXISTS
profiles_public_professionals_idx
ON public.profiles (id)
WHERE user_type = 'professional'
  AND is_public = true;


-- =========================================================
-- 2. TABLA PROFESSIONAL_PROFILES
-- =========================================================

CREATE TABLE IF NOT EXISTS public.professional_profiles (

    id uuid PRIMARY KEY
       REFERENCES public.profiles(id)
       ON DELETE CASCADE,

    headline text,

    specialties text[] NOT NULL DEFAULT '{}',

    website text,

    created_at timestamptz NOT NULL DEFAULT now(),

    updated_at timestamptz NOT NULL DEFAULT now()

);


-- =========================================================
-- 3. TABLA FAN_PROFILES
-- =========================================================

CREATE TABLE IF NOT EXISTS public.fan_profiles (

    id uuid PRIMARY KEY
       REFERENCES public.profiles(id)
       ON DELETE CASCADE,

    interests text[] NOT NULL DEFAULT '{}',

    created_at timestamptz NOT NULL DEFAULT now(),

    updated_at timestamptz NOT NULL DEFAULT now()

);


-- =========================================================
-- 4. RECUPERAR PERFILES EXISTENTES
-- =========================================================

INSERT INTO public.professional_profiles (id)
SELECT id
FROM public.profiles
WHERE user_type = 'professional'
ON CONFLICT (id) DO NOTHING;


INSERT INTO public.fan_profiles (id)
SELECT id
FROM public.profiles
WHERE user_type = 'fan'
ON CONFLICT (id) DO NOTHING;


-- =========================================================
-- 5. RLS
-- =========================================================

ALTER TABLE public.professional_profiles
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.fan_profiles
ENABLE ROW LEVEL SECURITY;


-- =========================================================
-- 6. POLITICAS PROFESSIONAL_PROFILES
-- =========================================================

DROP POLICY IF EXISTS
"Professional owner can view own profile"
ON public.professional_profiles;

CREATE POLICY
"Professional owner can view own profile"
ON public.professional_profiles
FOR SELECT
TO authenticated
USING (
    (SELECT auth.uid()) = id
    AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = professional_profiles.id
          AND p.user_type = 'professional'
    )
);


DROP POLICY IF EXISTS
"Professional owner can insert own profile"
ON public.professional_profiles;

CREATE POLICY
"Professional owner can insert own profile"
ON public.professional_profiles
FOR INSERT
TO authenticated
WITH CHECK (
    (SELECT auth.uid()) = id
    AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = professional_profiles.id
          AND p.user_type = 'professional'
    )
);


DROP POLICY IF EXISTS
"Professional owner can update own profile"
ON public.professional_profiles;

CREATE POLICY
"Professional owner can update own profile"
ON public.professional_profiles
FOR UPDATE
TO authenticated
USING (
    (SELECT auth.uid()) = id
    AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = professional_profiles.id
          AND p.user_type = 'professional'
    )
)
WITH CHECK (
    (SELECT auth.uid()) = id
    AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = professional_profiles.id
          AND p.user_type = 'professional'
    )
);


-- =========================================================
-- 7. POLITICAS FAN_PROFILES
-- =========================================================

DROP POLICY IF EXISTS
"Fan owner can view own profile"
ON public.fan_profiles;

CREATE POLICY
"Fan owner can view own profile"
ON public.fan_profiles
FOR SELECT
TO authenticated
USING (
    (SELECT auth.uid()) = id
    AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = fan_profiles.id
          AND p.user_type = 'fan'
    )
);


DROP POLICY IF EXISTS
"Fan owner can insert own profile"
ON public.fan_profiles;

CREATE POLICY
"Fan owner can insert own profile"
ON public.fan_profiles
FOR INSERT
TO authenticated
WITH CHECK (
    (SELECT auth.uid()) = id
    AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = fan_profiles.id
          AND p.user_type = 'fan'
    )
);


DROP POLICY IF EXISTS
"Fan owner can update own profile"
ON public.fan_profiles;

CREATE POLICY
"Fan owner can update own profile"
ON public.fan_profiles
FOR UPDATE
TO authenticated
USING (
    (SELECT auth.uid()) = id
    AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = fan_profiles.id
          AND p.user_type = 'fan'
    )
)
WITH CHECK (
    (SELECT auth.uid()) = id
    AND EXISTS (
        SELECT 1
        FROM public.profiles p
        WHERE p.id = fan_profiles.id
          AND p.user_type = 'fan'
    )
);


-- =========================================================
-- 8. PRIVILEGIOS DE LAS TABLAS ESPECIALIZADAS
-- =========================================================

REVOKE ALL ON TABLE public.professional_profiles
FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE public.fan_profiles
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE
ON TABLE public.professional_profiles
TO authenticated;

GRANT SELECT, INSERT, UPDATE
ON TABLE public.fan_profiles
TO authenticated;


-- =========================================================
-- 9. PRIVILEGIOS DE PROFILES
-- =========================================================

-- Eliminar privilegios generales innecesarios.
-- Se conservan los permisos de postgres y service_role.

REVOKE ALL ON TABLE public.profiles
FROM PUBLIC, anon, authenticated;

-- Lectura de perfiles propios, protegida por RLS.

GRANT SELECT ON TABLE public.profiles
TO authenticated;

-- Actualizacion exclusivamente de campos editables.

GRANT UPDATE (
    username,
    full_name,
    avatar_url,
    bio,
    location,
    city,
    region,
    is_public
)
ON TABLE public.profiles
TO authenticated;


-- =========================================================
-- 10. CAMBIO CONTROLADO DE MODALIDAD
-- =========================================================

CREATE OR REPLACE FUNCTION public.set_my_user_type(
    target_user_type text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    current_user_id uuid;
BEGIN

    current_user_id := (SELECT auth.uid());

    IF current_user_id IS NULL THEN
        RAISE EXCEPTION 'Autenticacion requerida';
    END IF;

    IF target_user_type IS NULL
       OR target_user_type NOT IN ('professional', 'fan') THEN
        RAISE EXCEPTION 'Tipo de usuario no valido';
    END IF;

    UPDATE public.profiles
    SET
        user_type = target_user_type,
        is_public = CASE
            WHEN target_user_type = 'fan' THEN false
            ELSE is_public
        END
    WHERE id = current_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Perfil no encontrado';
    END IF;

    IF target_user_type = 'professional' THEN

        INSERT INTO public.professional_profiles (id)
        VALUES (current_user_id)
        ON CONFLICT (id) DO NOTHING;

    ELSE

        INSERT INTO public.fan_profiles (id)
        VALUES (current_user_id)
        ON CONFLICT (id) DO NOTHING;

    END IF;

END;
$$;


REVOKE ALL
ON FUNCTION public.set_my_user_type(text)
FROM PUBLIC, anon;

GRANT EXECUTE
ON FUNCTION public.set_my_user_type(text)
TO authenticated;


-- =========================================================
-- 11. VISTA PUBLICA DE PROFESIONALES
-- =========================================================

CREATE OR REPLACE VIEW public.public_professional_profiles
WITH (
    security_barrier = true,
    security_invoker = false
)
AS
SELECT
    p.id,
    p.username,
    p.full_name,
    p.avatar_url,
    p.bio,
    p.city,
    p.region,
    pp.headline,
    pp.specialties,
    pp.website

FROM public.profiles p

INNER JOIN public.professional_profiles pp
    ON pp.id = p.id

WHERE
    p.user_type = 'professional'
    AND p.is_public = true;


REVOKE ALL
ON public.public_professional_profiles
FROM PUBLIC;

GRANT SELECT
ON public.public_professional_profiles
TO anon, authenticated;


-- =========================================================
-- 12. ACTUALIZACION AUTOMATICA DE TIMESTAMPS
-- =========================================================

CREATE OR REPLACE FUNCTION public.set_profile_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$;


DROP TRIGGER IF EXISTS profiles_set_updated_at_002
ON public.profiles;

CREATE TRIGGER profiles_set_updated_at_002
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_profile_updated_at();


DROP TRIGGER IF EXISTS professional_profiles_set_updated_at_002
ON public.professional_profiles;

CREATE TRIGGER professional_profiles_set_updated_at_002
BEFORE UPDATE ON public.professional_profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_profile_updated_at();


DROP TRIGGER IF EXISTS fan_profiles_set_updated_at_002
ON public.fan_profiles;

CREATE TRIGGER fan_profiles_set_updated_at_002
BEFORE UPDATE ON public.fan_profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_profile_updated_at();


-- =========================================================
-- 13. ACTUALIZAR FUNCION DE REGISTRO
-- =========================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE

    new_user_type text;

    base_username text;

    final_username text;

BEGIN

    new_user_type :=
        CASE
            WHEN new.raw_user_meta_data ->> 'user_type'
                IN ('professional', 'fan')
            THEN new.raw_user_meta_data ->> 'user_type'
            ELSE 'fan'
        END;


    base_username := lower(
        coalesce(
            new.raw_user_meta_data ->> 'username',
            ''
        )
    );

    base_username := regexp_replace(
        base_username,
        '[^a-z0-9_]+',
        '_',
        'g'
    );

    base_username := btrim(base_username, '_');

    IF base_username = '' THEN
        base_username := 'user_' || left(new.id::text, 12);
    END IF;

    final_username := left(base_username, 40);


    BEGIN

        INSERT INTO public.profiles (
            id,
            username,
            full_name,
            user_type
        )
        VALUES (
            new.id,
            final_username,
            nullif(
                btrim(new.raw_user_meta_data ->> 'full_name'),
                ''
            ),
            new_user_type
        )
        ON CONFLICT (id) DO NOTHING;

    EXCEPTION
        WHEN unique_violation THEN

            final_username :=
                left(base_username, 27)
                || '_'
                || left(replace(new.id::text, '-', ''), 12);

            INSERT INTO public.profiles (
                id,
                username,
                full_name,
                user_type
            )
            VALUES (
                new.id,
                final_username,
                nullif(
                    btrim(new.raw_user_meta_data ->> 'full_name'),
                    ''
                ),
                new_user_type
            )
            ON CONFLICT (id) DO NOTHING;

    END;


    IF new_user_type = 'professional' THEN

        INSERT INTO public.professional_profiles (id)
        VALUES (new.id)
        ON CONFLICT (id) DO NOTHING;

    ELSE

        INSERT INTO public.fan_profiles (id)
        VALUES (new.id)
        ON CONFLICT (id) DO NOTHING;

    END IF;


    RETURN new;

END;
$$;


-- El trigger existente se conserva.
-- No se crea un segundo trigger.

-- =========================================================
-- 14. ENDURECER PERMISOS DE FUNCIONES INTERNAS
-- =========================================================

REVOKE ALL ON FUNCTION public.handle_new_user()
FROM PUBLIC, anon, authenticated, service_role;

REVOKE ALL ON FUNCTION public.set_profile_updated_at()
FROM PUBLIC, anon, authenticated, service_role;

COMMIT;
