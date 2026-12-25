# 08I · Presentación profesional de las demos

## Punto de partida

08H probada en develop con nv06voz y fv06voz. Tras reemplazar la toma privada del hueco 2, las cuatro filas tenían su archivo y solo los huecos 1 y 3 estaban publicados. El resultado de 08I en Supabase y móvil está pendiente de validación.

## Qué cambia

En Mis demos se puede editar el título y la categoría de una toma privada o publicada. La categoría inicial es Otra para las grabaciones existentes. Editar no publica nada. En una toma ya publicada los cambios se ven al volver a cargar la ficha.

La primera toma publicada aparece en la cabecera. Hacer principal la mueve al inicio. Subir y Bajar cambian el orden de las publicadas. Al retirar la primera, la siguiente pasa a la cabecera. Si se vuelve a publicar se incorpora al final. Las privadas no participan. Con el perfil oculto no hay acceso para visitantes.

La ruta de Storage sigue usando los identificadores de perfil y demo. El campo slot indica el hueco disponible para almacenar. display_order determina el orden de escucha. Alterar uno no requiere mover archivos. La cabecera comparte con la ficha el control de pausa entre reproductores.

## Instalación

Guarda primero 08H en Git. Detén Next.js, aplica el parche, ejecuta las pruebas, lint y build. El ensayo SQL separado presupone dos tomas publicadas y el hueco 2 privado en nv06voz. Ejecutado entero, revierte la migración y el intercambio. Si falla, detente y revisa el mensaje.

Tras el ensayo correcto, ejecuta una sola vez supabase/migrations/009_presentacion_demos.sql completo desde SQL Editor. El resultado esperado es 009, true, true, false, false. No repitas el ensayo tras la migración. El cambio modifica la condición de publicación, por lo que todas las instancias de la app deben usar la nueva versión antes de reanudar las subidas. No vuelvas al servidor de 08H con 009 aplicada.

## Prueba manual

En nv06voz corrige el título privado del hueco 2 y elige Audiolibro. Asigna Doblaje y Narración a las publicadas. Desde fv06voz comprueba que la privada no aparece. Destaca la narración y recarga como visitante. Debe estar en cabecera, una sola vez. Reproduce Villano mientras suena Narración y verifica la pausa. Prueba los botones de orden en móvil. Retira la principal y comprueba el relevo. Vuelve a publicarla si quieres recuperar las dos tomas visibles.

Si otra pestaña cambió el orden, recarga la biblioteca antes de reintentar. No borres ninguna demo para corregir su título.

Consulta de control para el perfil de pruebas

```sql
SELECT d.slot, d.title, d.category, d.status, d.display_order,
  EXISTS (SELECT 1 FROM storage.objects o WHERE o.bucket_id='nextvoice-demos'
    AND o.name=p.id::text || '/' || d.id::text || '.mp3') AS archivo_correcto
FROM public.voice_demos d JOIN public.profiles p ON p.id=d.profile_id
WHERE p.username='nv06voz'
ORDER BY (d.status='published') DESC,d.display_order,d.slot;
```
