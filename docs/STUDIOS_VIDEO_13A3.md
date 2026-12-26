# NextVoice Studios · Diseño del cortador de vídeo 13A3

Estado al cierre de 13A2c. El cortador de audio funciona y se ha comprobado el cursor en pantalla. El cortador de vídeo queda pendiente de desarrollar. Se conserva la biblioteca de cuatro vídeos, sus miniaturas y los controles de publicación existentes. Sin cambios previstos en Supabase.

## 13A3.1 · Elegir y ver el fragmento en el dispositivo

En Mi perfil → Editar perfil → Mis vídeos, colocar Abrir cortador incluso cuando las cuatro plazas estén ocupadas. El usuario elige un MP4, ve el fotograma y ajusta Inicio y Fin con deslizadores o campos de segundos que admiten coma y punto. Seleccionar de entrada los primeros 30 segundos o el vídeo entero si dura menos.

Mostrar una línea de tiempo con los extremos, la zona elegida y el cursor verde menta de Studios. Calcular su posición respecto a la anchura de la pista con currentTime del vídeo. Ver selección reproduce una vez y se detiene al final. Permitir detener, restablecer y cancelar. Mantener el encuadre vertical u horizontal y ofrecer controles con teclado, etiquetas y foco visible. Si se añaden miniaturas, extraer pocas y en serie. Evitar cargar todos los fotogramas en memoria.

Propuesta inicial de entrada de hasta tres minutos y 20 MiB, H.264 con AAC opcional, hasta 1280 × 720 o 720 × 1280. El límite en bytes coincide con el proxy actual. Validar por separado el original largo y el fragmento final de 0,1 a 30 segundos. No ampliar los límites de publicación. La vista previa usa una URL local que se libera al cambiar o cerrar.

## 13A3.2 · Crear MP4

Antes de convertir, mostrar el aviso «Al crear el MP4 se enviará el vídeo original completo al servidor para recortarlo. No se guardará en tu biblioteca ni se publicará». Enviar solo al pulsar Crear MP4. Usar cuerpo binario sin envoltorio multipart y tiempos enteros en milisegundos.

Proponer POST /api/recortar-video con validación de origen, sesión profesional y titular como en mi-video. Limitar tamaño real, duración, pistas, resolución y concurrencia. Separar en video/inspect.ts la inspección de la fuente y la validación final. Reutilizar FFmpeg para recortar y codificar una vez, con límites de tiempo e hilos. Comprobar el resultado, retirar metadatos y limpiar temporales al terminar o fallar. Mantener el audio sincronizado y admitir vídeo mudo. Medir memoria y tiempo en la máquina virtual antes de ampliar límites.

## 13A3.3 · Descargar o guardar

Reproducir el resultado y permitir Descargar MP4 aunque la biblioteca esté llena. Con plaza libre, Usar como nuevo vídeo entrega el archivo al formulario de VideoPreview.tsx para titularlo y guardarlo en privado. Publicar requiere otra acción. Conservar los vídeos anteriores. Si cambia el intervalo, invalidar el resultado y conservar el original local.

## Pruebas para retomar

1. Con El Quinto Eco, elegir 2,000 a 8,000. Verificar seis segundos, movimiento del cursor, encuadre y sincronización. Repetir con la versión para doblar y un archivo sin pista de audio.
2. Probar horizontal, vertical y móvil, tiempo final exacto, 30 segundos, intervalo invertido, archivo truncado y exceso de tamaño. Comprobar que solo Crear MP4 genera una petición de conversión.
3. Probar sesión caducada, cancelación, cambio de archivo y error de conversión. Comprobar limpieza y que no se modifica la biblioteca.
4. Con cuatro plazas, descargar y probar el recorte en Comunidad → Compara tus tomas. Probar el guardado privado con una cuenta que tenga hueco.
5. Ejecutar pruebas, lint y build. Después valorar 13A4 para llevar el recorte directamente a la toma A o B.
