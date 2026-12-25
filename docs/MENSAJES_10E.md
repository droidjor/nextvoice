# 10E · Actualización de la conversación abierta

Requiere 015. Sin SQL adicional. Mientras el hilo esté abierto y la página sea visible se consulta nv_inbox con open cuatro segundos después de cada lectura. Al volver a la pestaña se consulta enseguida. Los fallos de red aumentan la espera hasta 30 segundos. No hay reenvío automático de mensajes. Si el servidor indica que ya no hay acceso, se abandona la conversación.

El botón Actualizar sigue disponible. El listado de hilos se actualiza al volver o pulsar Actualizar. No hay aún notificaciones, contador de no leídos ni suscripción en tiempo real. La consulta recupera hasta 100 mensajes cada vez. Medir tráfico y estudiar consultas incrementales antes de ampliar el piloto.

## Prueba manual

1. Abrir la conversación activa en dos ventanas visibles, nv06voz y fv06voz. En una dejar una respuesta a medias sin enviar. Enviar desde la otra. Comprobar la llegada sin pulsar Actualizar y que el borrador se conserva.
2. Cambiar de pestaña, enviar desde la otra cuenta y volver. Comprobar la lectura inmediata. Revisar en Red que se detienen las consultas automáticas al ocultar la pestaña o salir del hilo.
3. Probar Actualizar y responder una vez. Confirmar que no hay duplicados y que se conserva el historial al recargar.
4. Si el historial ocupa varias pantallas, desplazarse hacia arriba y comprobar que la llegada de mensajes no lleva al final.
