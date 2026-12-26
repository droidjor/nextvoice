# NextVoice Studios · Pruebas del cortador 13A3

En Mi perfil → Editar perfil → Mis vídeos → Abrir cortador, elegir un MP4 H.264 con audio AAC opcional, de hasta 180 segundos y 20 MiB. El lado largo admite 1280 píxeles y el corto 720. La vista previa se reproduce en el dispositivo. Inicio y Fin aceptan segundos con coma o punto y hasta tres decimales. El cursor verde sigue el reloj del vídeo. El corte se ajusta a los fotogramas disponibles.

Crear MP4 envía el original completo a /api/recortar-video con la sesión profesional. La ruta limita la conversión a una por proceso, recodifica con FFmpeg y limpia los archivos temporales al finalizar. Cancelar espera interrumpe la petición del navegador. Una conversión ya iniciada puede continuar en el servidor hasta terminar o agotar el tiempo. No se escribe en Supabase durante el recorte.

1. Probar El Quinto Eco de 2,000 a 8,000. Ver selección debe recorrer el tramo una vez y detenerse. Comprobar sonido, orientación, cursor, pausa y restablecimiento. Cambiar el fin y comprobar el fotograma.
2. Crear MP4, reproducir el resultado y descargarlo. Probar la descarga como toma en Comunidad. Repetir con la versión para doblar. Con cuatro plazas se mantiene la descarga y no se reemplaza ningún vídeo.
3. Probar un archivo horizontal sin pista de audio. Cambiar el intervalo y comprobar que desaparece el resultado anterior. Probar un intervalo superior a 30 segundos y otro invertido.
4. Si hay una plaza libre, Usar como nuevo vídeo abre el formulario para escribir el título. Comprobar el guardado privado y la publicación independiente. La biblioteca vuelve a validar y recodificar el MP4 al guardar.
5. Comprobar en móvil, con teclado y en la máquina virtual. Revisar consumo, cancelación y recuperación ante pérdida de conexión. Sin migraciones. La transferencia directa a Ensayos queda pendiente para 13A4.
