# 08B · Reserva de una demo privada

08A comprobado en Ubuntu con 16 pruebas, lint y build. El diagnóstico indicó RLS activo en storage.objects, cero políticas, owner_id presente y ausencia de voice_demos y del contenedor nextvoice-demos. El valor nulo de bucket_publico corresponde a esa ausencia. La reproducción real del probador queda pendiente de confirmar.

## Ensayo en el proyecto de pruebas

1. Ejecutar node scripts/ensayo-007.mjs desde la raíz. Copiar solo el SQL producido, desde el comentario inicial hasta ROLLBACK incluido.
2. En una consulta nueva del SQL Editor ejecutarlo todo junto como postgres. No ejecutar selecciones parciales ni abrir el archivo de migración para esta prueba.
3. Se crea la tabla en la transacción, se simulan los roles y se usa una fila de prueba sin archivo. Se cambia temporalmente la visibilidad de nv06voz. El perfil debe conservar VillaEnsayo y 2024. El visitante debe ser fv06voz. No se toca la cuenta personal. El ensayo espera que no haya automatizaciones externas sobre cambios de perfil.
4. Si todo pasa, la consulta devuelve «Ensayo de metadatos superado». En una consulta nueva comprobar que SELECT to_regclass('public.voice_demos') IS NULL AS ensayo_revertido; devuelve true. Si falla, guardar solo el error sin datos privados y comprobar la reversión. No repetir si la tabla existe.

## Diseño

- FRONTERA DE ESCRITURA. La app con sesión solo lee metadatos mediante RLS. El futuro servidor debe autenticar al usuario, verificar el perfil propio y validar el MP3 real antes de reservar. Nunca aceptar del formulario el identificador del propietario ni el estado de publicación. La clave privilegiada omite RLS y debe permanecer en el servidor. No se requiere ninguna clave nueva para este ensayo.
- La reserva nace pending. Una plaza por perfil impide dos reservas simultáneas. Después de verificar la subida se pasa a private. La publicación es voluntaria. El visitante necesita sesión, estado published y presencia del titular en el directorio. Volver a mostrar el perfil vuelve a hacer visible una demo que conserve estado published. La retirada individual debe pasarla a private.
- El archivo futuro usará el identificador aleatorio de la reserva como clave. La tabla no guarda enlaces. Estado deleting antes de retirar el objeto con la API de Storage. Eliminar el registro después. La relación RESTRICT bloquea el borrado del perfil hasta limpiar sus demos. Prever limpieza de reservas abandonadas.
- La migración 007 no crea el contenedor, no sube archivos ni cambia políticas de Storage. El ensayo comprueba permisos sobre metadatos. Quedan pendientes validación real de archivos, gestión de claves, almacenamiento, reproducción y pruebas entre sesiones.

## Aplicación definitiva, solo tras revisar el ensayo

Ejecutar una vez la migración original en el entorno acordado, sin anexar el ensayo. No repetir 002–006. No crear un contenedor público. Revisar la configuración antes de integrar la API de Storage.
