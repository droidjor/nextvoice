# 10F · Mensajes sin leer

Partimos de 10E y 015 con el hilo activo entre fv06voz y nv06voz. Detener el servidor. Ejecutar ensayo-10F.sql completo antes de instalar 016. Durante la transacción se usan mensajes ficticios, se comprueba la lectura selectiva y se revierte todo. El resultado debe ser 10F, true, active y el número anterior de mensajes. No repetir el ensayo una vez instalada la migración.

Tras validar el ensayo, ejecutar 016_no_leidos.sql una vez. Esperar 016, true, false, false. No exponer nv_chat ni nv_contact_api. La función usa la sesión y nunca entrega el texto, el remitente ni el momento de lectura. No hay doble marca de lectura para el remitente.

## Prueba con dos sesiones

1. Abrir la conversación en las dos cuentas y recorrer el historial. Los mensajes anteriores con read_at vacío empiezan como pendientes. No se inventan fechas para ellos.
2. Dejar nv06voz en Comunidad. Enviar dos mensajes desde fv06voz. El contador violeta de nv06voz debe subir en unos 12 segundos. Si solo hay solicitudes pendientes, hay un punto. Las solicitudes se gestionan por separado y no suman al número.
3. Abrir la bandeja. La fila tiene su propia cifra. Abrir la lista no debe borrar el contador. Actualizar la lista manualmente para ver nuevos hilos o el último texto.
4. Abrir el hilo en nv06voz y dejar los dos mensajes visibles. Deben descontarse tras la confirmación del servidor. Comprobar la otra dirección.
5. Con el hilo abierto cambiar a otra pestaña. Enviar otro mensaje. Antes de regresar, comprobar en SQL Editor que sigue pendiente. Al regresar se reanuda la consulta. Si se está leyendo más arriba, lo que queda fuera de pantalla sigue pendiente.

~~~sql
SELECT p.username AS remitente, count(*) FILTER (WHERE m.read_at IS NULL) AS pendientes_del_destinatario
FROM nv_chat.messages m
JOIN nv_chat.threads t ON t.id=m.thread_id
JOIN public.profiles p ON p.id=m.sender
JOIN public.profiles a ON a.id=t.starter
JOIN public.profiles b ON b.id=t.recipient
WHERE a.username='fv06voz' AND b.username='nv06voz' AND t.state='active'
GROUP BY p.username;
~~~

## Límites del piloto

Se cuenta sobre los 100 hilos y últimos 100 mensajes por hilo accesibles en 015. El navegador comprueba visibilidad cada 800 ms y agrupa identificadores. Se considera visible el 60 % del mensaje o del espacio disponible si es más largo. La visibilidad es una aproximación. No prueba que la persona leyera el texto. Una pestaña visible en otra ventana también puede marcar mensajes. Probar en móviles modernos antes de ampliar el piloto. Quedan pendientes paginación y medición de carga.
