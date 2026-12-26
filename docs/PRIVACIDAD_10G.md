# 10G · Privacidad en Mensajes

Requiere 017 y el hilo activo entre fv06voz y nv06voz. Mantener las dos cuentas de prueba con mensajes habilitados y el profesional visible en modo estándar. Detener el servidor. Ejecutar ensayo-10G.sql completo antes de instalar 018. Esperar 10G, true, active y el mismo número de mensajes que al empezar. La transacción simula bloqueos y rechazos sin enviar mensajes reales y se revierte al final.

Tras validar, ejecutar 018_privacidad_mensajes.sql una vez. Esperar 018, true, false, false. No exponer nv_chat ni nv_contact_api. No se modifican las migraciones anteriores. La primera consulta de la interfaz solo se hace al abrir Privacidad.

## Dos sesiones de prueba

1. Abrir Mensajes y pulsar Privacidad desde la lista. Confirmar que el panel carga antes de bloquear. Anotar el historial y los pendientes.
2. En nv06voz abrir el hilo y bloquear. Desde fv06voz actualizar la bandeja. La conversación debe ocultarse y su bloqueo no debe figurar en la lista de fv06voz.
3. Volver a nv06voz, Mensajes → Privacidad. Comprobar que solo aparece el alias. Probar Cancelar y después Desbloquear. Cerrar el panel. Actualizar ambas listas. El historial sigue y no hay mensajes nuevos. Los pendientes anteriores pueden reaparecer.
4. Si hay otra solicitud ficticia pendiente, rechazarla y recuperarla. Solo quien la rechazó puede devolverla a pendientes. El remitente verá que vuelve a estar pendiente. La aceptación es manual. No cambiar el estado del hilo activo a mano para probarlo.

El bloqueo se limita a mensajes. El directorio y los favoritos siguen sus propias reglas. Desbloquear quita únicamente el bloqueo propio. Si hay otro, el hilo permanece oculto. Una solicitud rechazada solo se recupera si las preferencias vigentes admiten el contacto. La lista se actualiza al abrir el panel y tras cada acción. Revisar paginación y gestión de abusos antes de producción.
