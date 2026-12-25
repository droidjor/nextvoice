# Fase 08A · Preparación del audio

Referencia local de desarrollo comunicada el 25/12/2026, develop 82522b3. La presencia del probador 07B está confirmada. Queda validar la reproducción en dispositivos reales. No se ha aplicado ninguna migración de audio.

## Prueba local

Con el perfil ficticio nv06voz visible, abrir su ficha como titular y elegir un MP3 propio de 15–30 segundos. Comprobar la duración y el tamaño. Elegir un vídeo propio, volver a Perfil y alternar entre ambos. Al iniciarse uno se debe pausar el otro. En otra sesión, fv06voz solo ve Perfil y Ficha. Recargar la primera sesión debe vaciar el ensayo. Volver a privado al terminar.

## Piloto propuesto

- Primera entrega con una demo por profesional. Probar MP3 hasta 3 MiB y 30 s. La extensión y los metadatos del navegador solo orientan. Antes de publicar, validar tamaño real, formato y duración en servidor. No cambiar aún los planes comerciales.
- Gestionar la subida desde /perfil incluso con perfil privado. Supabase Storage privado nextvoice-demos para los bytes, public.voice_demos para título, propietario, clave aleatoria de objeto, duración, tamaño y estado. Nunca incluir correos ni nombres originales en las rutas.
- Crear en privado. Solo el titular profesional podrá editar, publicar o retirar. Para cada reproducción ajena exigir sesión, demo publicada y perfil profesional visible. Validar estos permisos también fuera de la interfaz. Preferir acceso autenticado y evitar enlaces permanentes. Lo ya descargado no se puede recuperar.
- Reservar la plaza antes de subir. Probar dos envíos simultáneos. Si falla la operación, compensar y detectar restos. Para borrar, ocultar primero y eliminar el objeto mediante la API de Storage antes de cerrar el registro. Reintentar si falla.
- Ejecutar docs/REVISAR_STORAGE_08.sql en el editor de pruebas. Si ya hay políticas de objetos, revisar su alcance antes de crear otras. Si existen tabla o bucket, inspeccionar configuración antes de reutilizarlos. El recuento no certifica seguridad.
- Pruebas posteriores con las dos cuentas y sin sesión. Incluir retirada, cambio a privado, modificación ajena, archivo inválido y fallo de red. No usar la cuenta personal para los ensayos.

Referencias del proveedor

- https://supabase.com/docs/guides/storage/buckets/fundamentals
- https://supabase.com/docs/guides/storage/schema/design
