# 13C3 · Enviar una toma a revisión

El piloto admite solicitudes pendientes. No existe aún un muro de reproducción para terceros ni una cola de moderación operativa. La firma por participación es provisional hasta la reunión. La autoría interna se obtiene de la revisión del borrador. Una toma sin alias puede seguir identificando a alguien por su imagen o voz.

## Instalación

Conservar los dos borradores de prueba de fv06voz y nv06voz. Ejecutar el ensayo 13C3 completo antes de la migración. El ensayo revierte sus cambios y no escribe en Storage. Tras verificar las pruebas, lint, build y el ensayo, instalar 028 una sola vez. Esperar RLS y servidor activos, acceso directo y anónimo desactivados y cero envíos. No hay bucket nuevo ni cambios en la visibilidad de los perfiles.

## Recorrido de aceptación

1. Abrir Comunidad, Ensayar el reto y Abrir borrador como fan. Verificar que inicialmente no se elige ninguna firma. Elegir Con mi usuario, revisar el aviso de perfil privado y marcar la autorización. Cambiar a Sin mostrar mi usuario. La casilla debe volver a quedar vacía.
2. Confirmar con material propio o autorizado y enviar a revisión. Al recargar se conserva el estado. No se puede sustituir ni borrar la toma pendiente. Desde otra pestaña abierta antes del envío, intentar sustituir la versión. Actualizar si aparece un conflicto.
3. Como profesional, comprobar que solo aparece el borrador propio. Enviar con el alias de la cuenta y comprobar los recuentos con la consulta inferior. Seguirá habiendo dos objetos en Storage.
4. Retirar el envío del fan. Su borrador debe reproducirse y volver a ser editable. El del profesional continúa pendiente. Retirar el segundo si se desea repetir la prueba.
5. Para cambiar la firma, retirar y volver a enviar. El identificador de solicitud cambia en cada envío. Un cambio posterior del nombre de usuario no modifica la firma guardada. Antes del muro, decidir cómo tratar cambios de alias y perfiles ocultos, bloqueos y rechazos.

## Verificación de solo lectura

```sql
SELECT count(*) AS pendientes,
 count(*) FILTER (WHERE signature='anonymous') AS sin_usuario,
 count(*) FILTER (WHERE signature='username') AS con_usuario,
 (SELECT count(*) FROM public.challenge_drafts) AS borradores,
 (SELECT count(*) FROM storage.objects WHERE bucket_id='nextvoice-borradores') AS archivos
FROM public.challenge_entries WHERE state='pending';
```

El área de publicación sigue cerrada. La 028 impide otros estados. Para 13D hay que definir quién revisa y cómo se aprueba, se rechaza o se oculta material. Mantener el acceso a los archivos limitado a quien corresponda y conservar la retirada por el autor.
