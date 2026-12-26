# 10F2 · Punto de entrada a mensajes nuevos

Requiere 016. Aplicar sobre los cambios preparados de 10F. Primero detener el servidor y ejecutar ensayo-10F2.sql completo en Supabase antes de instalar 017. Esperar 10F2, true, active y tantos mensajes como antes. La prueba trabaja con el hilo entre fv06voz y nv06voz. La consulta comprobar-10F2.sql muestra quién tiene pendiente leer y desde cuándo, sin textos. Solo cuenta ese hilo.

Tras validar, ejecutar 017_inicio_no_leidos.sql una vez. Esperar 017, true, false, false. La 017 reemplaza la función interna de bandeja de 015 en su versión de este piloto. Si se ha modificado por otra vía, revisar diferencias primero. Conserva los permisos. Solo añade a cada mensaje un indicador de si le queda por leer a la cuenta actual. No revela fechas de lectura ni confirmaciones sobre el destinatario. No cambia el historial, los estados ni el cálculo de 016.

1. Abrir la conversación en ambas sesiones, recorrerla hasta que no queden pendientes. Cerrar el hilo y ejecutar comprobar-10F2.sql. Esperar dos ceros.
2. Dejar nv06voz en Comunidad. Enviar desde fv06voz. Debe quedar 0 para fv06voz y 1 para nv06voz. El contador global incluye otros hilos. Puede tardar una consulta periódica en actualizarse.
3. Enviar dos mensajes más. Abrir la lista como nv06voz. El contador debe mantenerse. Abrir la conversación y localizar «Mensajes nuevos» antes del primero de los tres, con su fecha y hora de Madrid debajo.
4. Recorrer los mensajes y volver a la lista. Reabrir. La línea desaparece si se han leído todos. Durante una visita conserva el inicio del tramo, aunque baje el contador. Una respuesta propia posterior a la línea no implica que esté pendiente.
5. Con el historial desplazado hacia arriba, comprobar que una llegada no interrumpe la lectura. El límite sigue siendo de 100 mensajes por hilo. En pestañas ocultas se pausa la lectura automática.
