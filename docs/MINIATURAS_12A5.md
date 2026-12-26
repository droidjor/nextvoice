# Miniaturas privadas de vídeo

Aplicar sobre 12A4 con el servidor detenido. Primero ensayo-12A5.sql completo en una consulta nueva. Comprobar ROLLBACK, tests y compilación antes de aplicar 023. No se toca el bucket. FFmpeg requiere libwebp.

Al entrar en edición se pide una miniatura para cada vídeo privado. Si falta, el servidor descarga esa toma desde Storage y extrae un fotograma al 25 % del clip, con alternativa al inicio. Guarda un WebP de hasta 320 píxeles de lado y 64 KiB en base64 en video_posters. La primera visita puede consumir una descarga por vídeo desde Storage al servidor. Las siguientes reutilizan la imagen. Solo se trae el MP4 al navegador cuando se abre el vídeo. Cambiar el título conserva la imagen. Borrar la fila del vídeo elimina la miniatura asociada. No hay publicación ni cambios de acceso al MP4.

Probar con nv06voz, recargar, cambiar de vídeo, comprobar la reproducción y editar un título. Comparar en móvil. Si falla la generación aparece el icono de reproducción. Revisar la migración y el codificador. Con fv06voz la ficha profesional sigue sin vídeos privados. Dos clips con los mismos fotogramas pueden tener carátulas idénticas.

Consulta de control en SQL Editor después de visitar Mis vídeos.

```sql
SELECT v.slot AS hueco,v.status AS estado,m.video_id IS NOT NULL AS miniatura,
 octet_length(decode(m.webp,'base64')) AS bytes
FROM public.profile_videos v JOIN public.profiles p ON p.id=v.profile_id
LEFT JOIN public.video_posters m ON m.video_id=v.id
WHERE p.username='nv06voz' ORDER BY v.slot;
```
