# 08E · De la primera demo a la primera escucha

Base comunicada de 08D. La subida privada y la escucha después de recargar se comprobaron con la demo de cinco pitidos. No eliminar esa toma para probar la publicación. Sin cambios de esquema, permisos de Storage ni variables de entorno.

## Prueba de aceptación pendiente

1. Abrir dos sesiones, nv06voz y fv06voz. En la primera, desde /perfil, revisar los datos que se harán visibles, mantener VillaEnsayo oculta, cambiar la visibilidad a Público y guardar. Comprobar que la demo sigue privada.
2. En la segunda, abrir /profesionales/nv06voz. Debe verse la ficha sin demo. Comprobar que no hay edición ni ensayos del titular.
3. En Mi demo de voz, probar primero Cancelar. Después pulsar Publicar en mi perfil y Confirmar publicación. No se sube otra copia.
4. Recargar la ficha desde fv06voz. Probar la reproducción, pausa, avance y final. La onda se calcula después de solicitar el MP3. Si el navegador no permite la primera reproducción, pulsar de nuevo. Si falla el cálculo visual queda el control de posición.
5. Con el perfil aún público, recargar la ficha del visitante y dejarla abierta sin pulsar reproducir. En nv06voz, Retirar de mi perfil. El botón antiguo ya no debe iniciar una nueva descarga. Recargar la ficha y comprobar que desaparecen la demo y la pestaña Demos. El titular conserva el original. Una copia que alguien ya descargó no se puede recuperar.
6. Repetir publicando otra vez, ocultar todo el perfil y recargar desde la otra sesión. Debe mostrar Perfil no disponible. El estado de la demo sigue publicado aunque la ficha esté oculta. Retirar desde Mi perfil antes de volver a hacer público el perfil si se quiere conservar la privacidad.
7. Sin sesión, comprobar que el enlace de la ficha redirige a iniciar sesión. Mantener el contenedor privado.

## Comportamiento del piloto

La modificación comprueba sesión, profesional, titular, identificador y estado previo. Solo se permite publicar desde una ficha pública con nombre de usuario. Para retirar basta con ser el titular. Hay que retirar antes de borrar. La portada y Demos comparten el reproductor. El ensayo local de 07B sigue separado.

La descarga requiere sesión. El servidor comprueba la demo publicada y el directorio con los permisos del oyente antes y después de preparar el audio. Se entrega solo el flujo MP3 con FFmpeg, sin recodificar, sin etiquetas ID3 ni carátula. Esta operación no anonimiza lo que se dice o escucha. No se facilita una URL permanente de Storage.

Coste pendiente de evaluar antes de escalar. El servidor recupera y procesa el archivo en cada nueva descarga. Limitar solicitudes y concurrencia antes de abrir el servicio, aislar FFmpeg y valorar generar una copia de escucha en el momento de publicar.

## Ideas para la reunión

Probar recorte no destructivo con dos marcadores y escucha previa. Comparar audio de 15 y 30 segundos, vídeo de 20 y 40, y un fragmento elegido de ocho segundos para el directorio. Pendiente de decisión. Este paquete conserva el piloto de una demo de 30 segundos y 3 MiB.
