# 12A4 · Biblioteca privada

Aplicar sobre 592616b. Parar el servidor de desarrollo. Comprobar el parche, los tests, lint, build y el ensayo 12A4 completo antes de ejecutar la migración 022. El ensayo espera el clip privado de nv06voz, comprueba los permisos, simula reservas y libera una temporal. Termina en ROLLBACK. No sube ni borra objetos. La instalación definitiva se hace en otra consulta con la migración 022. Arrancar la versión nueva después de la migración. La versión anterior de la API espera una sola fila.

1. En Mi perfil → Editar perfil → Mis vídeos, corregir el título del primer vídeo y comprobar que el archivo se reproduce al recargar.
2. Añadir la versión para doblar y dos tomas de prueba autorizadas. Revisar el contador y abrir una por una. La biblioteca solo descarga la toma elegida.
3. Con cuatro entradas desaparece Añadir vídeo. Las reservas pendientes y los borrados en curso cuentan para el límite.
4. Cancelar el borrado del segundo vídeo y comprobar que se mantiene. Después borrar solo una copia de prueba, verificar los otros tres y reutilizar el hueco.
5. Comprobar los recuentos con docs/COMPROBAR_VIDEO_12A3.sql. En la sesión del aficionado revisar que la ficha profesional sigue sin vídeos privados.

El cambio de título solo actualiza la fila del vídeo seleccionado. Se conserva el identificador, la ruta y el objeto. El selector de plaza se calcula en servidor. La combinación de propietario y plaza es única en PostgreSQL. Dos subidas simultáneas que pidan la misma plaza no se sobrescriben. Recargar si hay conflicto.
