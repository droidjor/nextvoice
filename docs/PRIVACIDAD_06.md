# Fase 06 · Privacidad entre cuentas

Pendiente de ejecutar. Requiere la migración 006 aplicada. Esta fase no modifica el esquema.

## Preparación

Usar un entorno de pruebas y dos sesiones independientes, por ejemplo Safari y Firefox. Dejar fuera la cuenta personal. Registrar desde NextVoice con dos direcciones de prueba controladas, confirmar cada alta si se solicita y comprobar el usuario activo antes de editar. Usar contraseñas distintas. No compartir correos, enlaces de confirmación, tokens ni capturas con datos personales.

- A · Profesional, nombre Voz Prueba, usuario nv06voz, Actor / Actriz y Traductor. Introducir año 2024, tono Grave y ubicación VillaEnsayo. Desactivar mostrar ubicación. Guardar como privado.
- B · Aficionado, nombre Fan Prueba, usuario fv06voz. Comprobar que no muestra editor de experiencia ni opción para publicar el perfil profesional.

## Recorrido

1. Desde B abrir Comunidad → Usuarios, borrar filtros y buscar nv06voz. Con A privado debe haber cero coincidencias.
2. En A cambiar solo a público, guardar y recargar. En B recargar el directorio y repetir la búsqueda. Debe aparecer A con su insignia y sin VillaEnsayo. Probar Actor / Actriz y Grave, después Agudo. Solo la primera combinación debe coincidir.
3. En A buscar fv06voz en el directorio profesional. Debe haber cero coincidencias.
4. Mientras A esté público y su ubicación siga oculta, ejecutar en Supabase SQL Editor el archivo docs/COMPROBAR_PRIVACIDAD_06.sql completo. Esperar todos los indicadores a true. Si falla, detenerse y anotar solo el indicador o mensaje sin datos personales.
5. En A volver a privado, guardar y recargar. En B recargar, eliminar filtros y confirmar que nv06voz desaparece. Repetir el SQL con A privado. Todos los indicadores deben seguir a true.
6. Abrir /comunidad/usuarios sin sesión. Comprobar la redirección al inicio de sesión.

## Alcance

La consulta comprueba permisos de lectura con la identidad simulada de B. No ensaya escrituras. Antes de cerrar la fase, probar en un entorno de pruebas que B no puede cambiar la biografía ni las categorías de A y viceversa. Registrar el resultado de cada prueba por separado.
