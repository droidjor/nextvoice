# 12A3 · Un vídeo privado por profesional

Requiere 021, bucket privado nextvoice-videos de 20971520 bytes limitado a video/mp4, clave de servidor ya usada para demos y FFmpeg con libx264 y AAC. Reiniciar Next tras cambiar la configuración del proxy. El ajuste experimental del búfer a 20 MiB afecta a todas las rutas que pasan por el proxy.

El navegador previsualiza el original. Guardar envía al servidor el cuerpo MP4 y un título. Se procesa una toma por proceso de Node. Se admite un vídeo H.264 con cero o una pista AAC mono o estéreo, hasta 30 s y 720p. Se genera una copia MP4 H.264/AAC de hasta 30 fps sin copiar los metadatos de origen. Se conserva solo esta copia. No se publica en la ficha. Abrir descarga la copia completa a memoria bajo demanda. Borrar no retira copias ya descargadas.

## Prueba con cuentas ficticias

1. Con nv06voz, guardar El Quinto Eco. Recargar, abrir y pulsar reproducir. Probar también en móvil. Comprobar el audio y buscar hacia el final. Ejecutar COMPROBAR_VIDEO_12A3.sql. Debe haber una fila privada, un archivo y coincidencia de ruta y tamaño.
2. En la otra sesión entrar como fv06voz. La ficha profesional no debe mostrar el vídeo. Desde la consola del navegador en NextVoice ejecutar la consulta inferior. Esperar 403. Sin sesión se espera 401. Estos controles comprueban la barrera de cuenta, sin imprimir credenciales.
3. Volver a la cuenta profesional. Cancelar una eliminación y verificar que se conserva. Cuando se quiera probar el borrado, confirmar sobre el clip ficticio, recargar y verificar ambos recuentos a cero. Volver a guardar si se desea.
4. Si se corta la red, recargar antes de repetir. Una reserva pendiente admite limpieza tras diez minutos. Una eliminación interrumpida permite reintentar. No borrar manualmente filas ni objetos.

```js
fetch("/api/mi-video", {headers: {"x-nv-profile":"otra-cuenta"}}).then(r => console.log(r.status))
```

Antes de producción quedan por probar interrupciones reales, límites del proveedor y rendimiento con carga. Aislar el procesamiento multimedia, añadir límites de uso por cuenta, limpieza programada de reservas y reconciliación de objetos. La exclusión en memoria no coordina varias instancias.
