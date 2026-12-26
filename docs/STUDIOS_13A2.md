# NextVoice Studios · Recortador de audio 13A2

Mi perfil → Editar perfil → Mis demos → Abrir cortador. Elige un MP3 local de hasta 30 MiB y cinco minutos. Ajusta Inicio y Fin con los deslizadores o escribe segundos con hasta tres decimales. Se admite punto o coma. Escuchar selección reproduce una vez el tramo. Restablecer selecciona los primeros 30 segundos, o todo el audio si es más corto.

Crear MP3 envía únicamente los canales seleccionados en PCM estéreo de 48 kHz y 16 bits. El máximo de 30 segundos equivale a 5 760 000 bytes. El servidor comprueba la sesión y el perfil profesional, limita a dos conversiones simultáneas por proceso y convierte con FFmpeg a 192 kbit/s. Elimina el directorio temporal al finalizar. La conversión no escribe en Supabase ni ocupa plaza. Requiere libmp3lame. La recodificación MP3 conlleva pérdida de calidad. Antes de abrirlo al público, medir memoria en móviles, tiempos de red y límites por usuario.

Se puede descargar el resultado aunque la biblioteca esté llena. Con una plaza libre, Usar como nueva demo lleva al título y la categoría. Guardar demo privada usa las validaciones habituales. Publicar es un paso independiente. El original y las demos guardadas no se editan. Sin migraciones ni cambios en vídeo.

## Ensayo de aceptación

1. Abrir NextVoice-prueba.mp3. Introducir 1,000 y 7,000. Escuchar tres pitidos y comprobar una duración de seis segundos al descargar.
2. Cambiar el fin y comprobar que el MP3 anterior desaparece. Probar inicio posterior al fin, tiempo fuera del original y un intervalo mayor de treinta segundos.
3. Probar una grabación larga. Elegir los últimos 15 segundos con teclado. Comprobar la reproducción y el foco en el campo de título al usar el corte.
4. Si hay una plaza libre, guardar en privado y comprobar desde otra sesión que no se muestra. Con cuatro demos, conservarlas y probar la descarga en la sala de ensayo de Comunidad.
5. Cerrar el editor. Reabrir sin selección previa. Probar una red interrumpida durante la conversión y reintentar sin perder el tramo.
