# 12A6 · Vídeos en la ficha profesional

Con 023 instalado y la biblioteca privada comprobada, detener el servidor. Ejecutar el ensayo completo en una consulta nueva, revisar la reversión y las pruebas locales antes de instalar 024. El ensayo cambia temporalmente la visibilidad de nv06voz y el estado del primer vídeo dentro de una transacción. No opera sobre Storage. La instalación definitiva conserva todos los vídeos privados.

El titular elige Publicar en mi ficha por vídeo. Las nuevas subidas siguen siendo privadas. Publicar requiere ficha profesional visible y nombre de usuario válido. Solo usuarios con sesión pueden consultar la selección desde nv_visible_videos. Esta vista filtra explícitamente estado, directorio y sesión, y excluye las rutas de Storage. La API comprueba la visibilidad antes y después de leer un MP4 o su miniatura. Nunca se genera un enlace externo.

## Prueba con dos sesiones

1. Abrir la ficha de nv06voz como fv06voz. Sin vídeos publicados, la pestaña Vídeos no aparece.
2. En la edición de nv06voz publicar solo la primera toma autorizada. Recargar la ficha en la otra sesión. Comprobar que hay una sola tarjeta con miniatura y reproducción a petición. Comparar Mi perfil. Probar también en móvil.
3. Retirar la toma conservando la ficha abierta en la otra sesión. Cerrar el reproductor y volver a solicitar el clip desde la tarjeta anterior. Debe fallar. Actualizar la ficha y confirmar que desaparece la pestaña. Retirar impide nuevas descargas, pero no borra los bytes ya recibidos ni impide grabaciones.
4. Si se oculta el perfil completo, se ocultan todos los vídeos de la ficha. Al hacerlo visible vuelven los marcados como publicados, igual que las demos. Para evitarlo, retirar cada vídeo antes de reactivar el perfil.
5. Tras retirar todo, comprobar los cuatro MP4 y miniaturas originales. Mantener el bucket privado.

Por ahora el reproductor descarga el clip completo al pulsar la tarjeta. No precarga MP4. Antes de abrir el servicio al público conviene medir el tráfico y valorar reproducción por rangos. Quedan fuera de esta fase los enlaces sin sesión y los trabajos destacados.
