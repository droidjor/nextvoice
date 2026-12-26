# Foto y portada · Piloto 12C

Antes de instalar 026, ejecutar el ensayo completo con nv06voz visible y fv06voz como fan. Verificar el rollback y las pruebas. No se crea bucket. La tabla almacena únicamente dos recortes WebP por persona, hasta 64 KiB y 512 KiB antes de Base64. Vigilar el tamaño de la base y el tráfico del directorio antes de escalar.

En Editar perfil, seleccionar Foto y portada. El navegador abre JPG, PNG o WebP de hasta 10 MiB y comprueba el límite de 32 megapíxeles tras decodificar. Los deslizadores admiten teclado. El eje sin margen permanece fijo hasta ampliar. La foto se muestra circular, pero se guarda el cuadrado completo, incluidas las esquinas. La portada se adapta al dispositivo y puede perder parte de los bordes. Los píxeles transparentes toman fondo oscuro. El servidor recibe RGBA de tamaño fijo, comprueba la sesión y convierte con FFmpeg. No se conserva el original. Guardar sustituye el recorte anterior. Restaurar borra el recorte elegido. La URL antigua sigue como alternativa y se puede vaciar en los datos personales.

1. Probar cancelar, guardar y recargar cada imagen por separado. Verificar en Mi perfil y otra sesión la ficha del profesional, el directorio, Mi selección y la bandeja.
2. Probar un archivo no válido y una imagen de más de 10 MiB. Confirmar que no cambian las anteriores.
3. Ocultar la ficha y recargar como fan. Deben desaparecer las fotos ajenas, incluida la de Mensajes. El fan solo ve sus propias imágenes en su perfil y edición. Una imagen ya descargada puede permanecer en una vista abierta.
4. Restaurar solo una imagen. Verificar que se conserva la otra, los destacados y los vídeos. Repetir con teclado y en móvil.

Si se revierte la interfaz, conservar la tabla hasta decidir con sus titulares qué hacer con las imágenes. La copia Git no contiene los datos de Supabase.
