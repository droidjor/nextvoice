# 08C y 08D · Una demo privada desde Mi perfil

El diagnóstico de 08C confirmó nextvoice-demos privado, 3145728 bytes y audio/mpeg. Requiere 007 aplicada. No hay migración nueva ni se abre el acceso directo a Storage.

## Desarrollo en Ubuntu

1. Instalar el paquete ffmpeg de Ubuntu y comprobar ffmpeg y ffprobe. Se necesitan en tiempo de ejecución y para las pruebas. No se modifican las dependencias de npm.
2. Ejecutar node --test tests/*.mjs y npm run lint && npm run build. Los tres nuevos casos usan silencio temporal. El servidor necesita Node, un directorio temporal con permiso de escritura y los binarios en /usr/bin o /bin.
3. En la raíz de la aplicación comprobar que git check-ignore -v .env.local muestra la regla .env* y que git ls-files -- .env.local no devuelve nada. Conservar las variables existentes. En el proyecto Supabase de pruebas, API Keys, crear una clave secreta independiente para este servidor. Añadirla una vez en .env.local como SUPABASE_SECRET_KEY, sin prefijo público. No compartir claves ni imprimir el archivo. Restringir los permisos con chmod 600 .env.local. Reiniciar Next.js.
4. Usar npm run dev -- --hostname 127.0.0.1 desde Ubuntu para una prueba local. No exponer este piloto a Internet.

## Prueba de aceptación pendiente

- Abrir /perfil con nv06voz. Mantener el perfil privado. En Mi demo privada elegir una grabación propia corta y sin información sensible, introducir título y guardar. No utilizar el probador temporal de la ficha visitable.
- Recargar, cargar el reproductor y reproducir. Cerrar sesión y volver a entrar. Comprobar que la demo sigue disponible. El archivo recibido es el original, incluidos sus posibles metadatos. No se comparte a visitantes.
- En la sesión de fv06voz comprobar que no aparece el formulario. La publicación y el acceso de terceros aún no existen.
- Probar la cancelación del borrado. Si se quiere retirar la toma de prueba, confirmar la eliminación y recargar. Comprobar que se libera el espacio del piloto. El original en el dispositivo se conserva.
- Si se interrumpe la subida, recargar antes de reintentar. Una reserva pending admite limpieza manual desde la interfaz tras diez minutos. Una reserva deleting permite repetir el borrado. Ante errores persistentes, conservar el estado y revisar sin borrar filas manualmente.

## Límites del piloto

El navegador remite el MP3 al servidor de Next.js. El servidor verifica la identidad con la sesión, exige perfil profesional y acota la operación a su identificador. La clave privilegiada omite RLS, por lo que todas las escrituras y descargas se restringen en el servidor. La lectura de metadatos usa la sesión de la persona. El componente de escucha descarga el archivo completo bajo demanda. Sin enlaces públicos. La ruta es /api/mi-demo.

El indicador de formato en el navegador es orientativo. El servidor comprueba bytes, códec y duración decodificada con FFmpeg. La conversión a mono solo cuenta muestras. No altera el MP3 guardado. Antes de abrirlo fuera de la prueba controlada, limitar tráfico y concurrencia, aislar y mantener actualizados los decodificadores, automatizar limpieza de subidas fallidas, revisar eliminación y retención, y probar autorización con cuentas reales de prueba. Verificar compatibilidad del alojamiento con FFmpeg. No habilitar publicación sin revisar etiquetas y carátulas incrustadas.
