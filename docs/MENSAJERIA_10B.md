# 10B · Conversaciones y solicitudes

## Estado

En 10A fv06voz quedó como fan privado y nv06voz como profesional público, ambos con mensajes habilitados y modo estándar. Esta entrega prepara la base de datos. No hay todavía bandeja ni botones de envío. No añadir nv_chat a los esquemas expuestos de Supabase. No se conceden permisos de aplicación en 013.

## Flujo y decisiones provisionales

La cuenta de origen se obtiene de auth.uid(). Solo se inicia contacto con un profesional público. Una solicitud incluye un primer texto. Mientras esté pendiente, solo el destinatario puede aceptar o rechazar. El rechazo cierra el par a nuevos envíos en el piloto. No hay botón para reconsiderarlo todavía. Una conversación aceptada permite responder al aficionado sin publicar su perfil. Las preferencias de primer contacto y la visibilidad afectan a nuevos hilos. Las conversaciones activas se pausan si alguien deshabilita los mensajes o bloquea al otro. Un bloqueo no borra el historial.

Hay una sola conversación por pareja, en cualquier sentido. Los límites de prueba son 500 caracteres por solicitud, 2000 por mensaje normal, 10 conversaciones nuevas por hora y 30 mensajes por minuto por remitente. Todavía no son condiciones comerciales. read_at se reserva para una entrega posterior. Las referencias a perfiles usan borrado en cascada, por lo que eliminar físicamente una cuenta elimina los hilos compartidos. Revisar esta decisión de conservación antes de abrir a usuarios reales.

## Ensayo previo

Con el servidor detenido, ejecutar ensayo-10B.sql completo en SQL Editor de pruebas antes de 013. El esquema nuevo y los permisos para simular usuarios solo existen dentro de la transacción. No se modifica la tabla de perfiles. Se comprueban solicitud, límites de texto inicial, autocontacto, segundo envío, aceptación ajena, identidad simulada fuera del hilo, rechazo, reintento, aceptación, respuesta y bloqueo. Los intentos fallidos no deben dejar mensajes. El resultado final debe indicar 10B y true junto a los recuentos de favoritos actuales.

Tras revisar el resultado y solo si se desea instalar la base, ejecutar una vez supabase/migrations/013_conversaciones.sql. Debe devolver 013, 3, false, false, 0. No repetir el ensayo después. La aplicación no tendrá acceso a las funciones de escritura hasta preparar la integración.

## Siguiente entrega

Antes de permitir envíos, integrar el flujo con controles de sesión y cuenta, definir qué identidad revela una solicitud de fan, incluir bloqueo y rechazo, y comprobar la experiencia desde móvil. Mantener el acceso a funciones privilegiadas fuera de esquemas expuestos. Probar también el contacto profesional con otra cuenta de prueba, límites bajo concurrencia y cambios de preferencias. No utilizar el usuario original para esos ensayos.
