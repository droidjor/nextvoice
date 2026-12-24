-- NextVoice · 003 · Ejecutar el archivo completo en el SQL Editor de Supabase.
-- Solo para el esquema existente. No sustituye a la inicialización de una base vacía.
-- Requiere permisos para modificar la tabla y la función de alta.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL search_path = pg_catalog;

LOCK TABLE public.profile_categories IN ACCESS EXCLUSIVE MODE;

DO $migration$
DECLARE
    fn_oid oid := 'public.handle_new_user()'::regprocedure;
    ddl text;
    body text;
    updated_body text;
    current_check text;
    expected_check text;
    valid_check boolean;
    old_list constant text := $old$IF selected_category IN (
                'actor',
                'locutor',
                'director',
                'organization'
            ) THEN$old$;
    new_list constant text := $new$IF selected_category IN (
                'actor',
                'locutor',
                'director',
                'organization',
                'tecnico',
                'traductor',
                'ajustador'
            ) THEN$new$;
    old_check constant text := $old$CHECK ((category = ANY (ARRAY['actor'::text, 'locutor'::text, 'director'::text, 'organization'::text])))$old$;
    new_check constant text := $new$CHECK ((category = ANY (ARRAY['actor'::text, 'locutor'::text, 'director'::text, 'organization'::text, 'tecnico'::text, 'traductor'::text, 'ajustador'::text])))$new$;
BEGIN
    SELECT pg_get_constraintdef(c.oid), c.convalidated
      INTO STRICT current_check, valid_check
      FROM pg_constraint c
     WHERE c.conrelid = 'public.profile_categories'::regclass
       AND c.conname = 'profile_categories_allowed' AND c.contype = 'c';

    IF NOT valid_check OR current_check NOT IN (old_check, new_check) THEN
        RAISE EXCEPTION '003 cancelada. Revisar la definición actual de profile_categories_allowed.';
    END IF;

    SELECT pg_get_functiondef(p.oid), p.prosrc
      INTO STRICT ddl, body
      FROM pg_proc p
     WHERE p.oid = fn_oid AND p.prorettype = 'trigger'::regtype
       AND p.prosecdef AND p.prolang = (SELECT oid FROM pg_language WHERE lanname = 'plpgsql');

    IF NOT EXISTS (
        SELECT 1 FROM pg_trigger t
         WHERE t.tgrelid = 'auth.users'::regclass AND t.tgfoid = fn_oid
           AND NOT t.tgisinternal AND t.tgenabled IN ('O','A')
           AND (t.tgtype & 4) = 4
    ) THEN
        RAISE EXCEPTION '003 cancelada. No se encontró el trigger activo de INSERT en auth.users.';
    END IF;

    -- Solo se sustituye el bloque literal comprobado. No se reconstruye el resto del alta.
    IF strpos(body, old_list) > 0 AND strpos(body, new_list) = 0
       AND length(body) - length(replace(body, old_list, '')) = length(old_list) THEN
        updated_body := replace(body, old_list, new_list);
    ELSIF strpos(body, new_list) > 0 AND strpos(body, old_list) = 0 THEN
        updated_body := body;
    ELSE
        RAISE EXCEPTION '003 cancelada. Revisar el bloque de categorías en handle_new_user().';
    END IF;

    IF current_check = old_check THEN
        ALTER TABLE public.profile_categories DROP CONSTRAINT profile_categories_allowed;
        ALTER TABLE public.profile_categories ADD CONSTRAINT profile_categories_allowed
            CHECK (category IN ('actor', 'locutor', 'director', 'organization',
                                'tecnico', 'traductor', 'ajustador'));
    END IF;

    IF updated_body <> body THEN
        EXECUTE replace(ddl, old_list, new_list);
    END IF;

    SELECT pg_get_constraintdef(c.oid) INTO STRICT expected_check
      FROM pg_constraint c
     WHERE c.conrelid = 'public.profile_categories'::regclass
       AND c.conname = 'profile_categories_allowed' AND c.convalidated;

    IF expected_check IS DISTINCT FROM new_check OR NOT EXISTS (
        SELECT 1 FROM pg_proc p WHERE p.oid = fn_oid
          AND p.prosrc = updated_body AND p.prosecdef
    ) THEN
        RAISE EXCEPTION '003 cancelada. No se pudo verificar el cambio completo.';
    END IF;
END;
$migration$;

COMMIT;

-- Resultado de control. Solo muestra metadatos.
SELECT c.convalidated AS restriccion_validada,
       pg_get_constraintdef(c.oid) AS categorias_permitidas,
       (p.prosrc LIKE '%''tecnico''%' AND p.prosrc LIKE '%''traductor''%'
        AND p.prosrc LIKE '%''ajustador''%') AS alta_actualizada
FROM pg_catalog.pg_constraint c
JOIN pg_catalog.pg_proc p ON p.oid = 'public.handle_new_user()'::regprocedure
WHERE c.conrelid = 'public.profile_categories'::regclass
  AND c.conname = 'profile_categories_allowed';
