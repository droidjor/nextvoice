# 10C · Primer contacto en la ficha profesional

Piloto de desarrollo para las cuentas de prueba. La 014 habilita el envío para todas las sesiones que cumplan las preferencias, sin lista cerrada de cuentas. No desplegar en producción. Aún faltan la bandeja, la interfaz de respuesta, rechazo y bloqueo y las pruebas con dos profesionales. No añadir nv_contact_api ni nv_chat a los esquemas expuestos.

1. Partir de la 013 sin hilos. Comprobar tests, lint, build y diff. Ejecutar ensayo-10C.sql completo una sola vez antes de la 014. El ensayo simula la sesión del fan, comprueba el alias, el modo, la longitud y el reintento secuencial. Revierte la transacción y espera 10C, true, 0. No prueba concurrencia real.
2. Tras verificar el ensayo, ejecutar 014_primer_contacto.sql completa una vez. Esperar 014, true, false, false, 0.
3. En una sesión de fv06voz visitar /profesionales/nv06voz y pulsar Contactar. Confirmar que aparece @fv06voz, sin correo ni nombre privado. Cerrar sin enviar y comprobar que el contador de mensajes sigue a cero. La redacción se conserva en memoria en esa ficha. En la ficha propia no debe aparecer Contactar.
4. Solo con las cuentas de prueba, enviar una solicitud de texto ficticio. Reabrir Contactar. Debe indicar pendiente y no ofrecer otro envío. Conservarla para la bandeja de 10D.

La vista previa se consulta al abrir. La sesión determina el remitente. El UUID de la vista, el alias y el modo protegen frente a cambios entre apertura y envío. Si se pierde la respuesta de red, volver a abrir para consultar el estado. Un cierre durante el envío no lo cancela. No se guarda el alias en el mensaje. La bandeja deberá mostrar el usuario actual o la etiqueta genérica, sin exponer el nombre privado de un fan.
