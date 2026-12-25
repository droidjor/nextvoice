# 08J · Escuchar la demo principal desde Comunidad

Se parte de 08I con la migración 009 aplicada. El usuario comprobó cuatro archivos presentes, Villano y Documental publicados y dos tomas privadas con orden cero. La prueba real de 08J queda pendiente.

## Funcionamiento

La pantalla recupera los perfiles visibles y consulta los metadatos de demos publicadas por grupos de hasta 32 perfiles con la sesión del visitante. Elige la de menor display_order, con slot como desempate, igual que la ficha. Las tarjetas conservan únicamente título, categoría, duración e identificador de la demo principal. No hay migraciones ni cambios en el servidor.

Solo al pulsar Escuchar se solicita el audio a /api/escuchar. Al elegir otra tarjeta se cancela la petición o reproducción anterior y se libera su copia local. Si un filtro quita de la pantalla la tarjeta activa, se detiene el reproductor. Un cambio de orden se refleja al recargar la lista. Retirar una toma impide nuevas descargas pero no recupera los datos ya entregados.

Si falla la consulta de metadatos se mantienen las fichas y se muestra un aviso. El filtro Solo con demo se combina con los existentes. Se ha ajustado también el fondo del micrófono en la cabecera de escritorio.

## Prueba de aceptación

1. Con fv06voz entra en Comunidad → Usuarios y busca nv06voz. Si el orden sigue como en la última prueba debe salir Villano. Compara con la cabecera.
2. Pulsa Escuchar, pausa y desplázate por la onda. Comprueba en móvil que el botón Ver perfil sigue separado. Filtra por otro nombre y comprueba que cesa el audio.
3. Activa Solo con demo y combina con especialidad. Prueba Limpiar filtros desde un resultado vacío. Las tomas privadas no deben aparecer.
4. En nv06voz elige Documental como principal. Recarga el directorio desde fv06voz y verifica la nueva principal.
5. Con el directorio recién actualizado, antes de pulsar Escuchar, retira Documental en otra sesión. El botón antiguo debe indicar que ya no está disponible. Recarga y comprueba el relevo de Villano. Si quieres restaurar la prueba vuelve a publicar Documental al final.
6. Si hay dos profesionales de prueba con demo, pulsa uno y enseguida el otro. Solo debe oírse el último. Si no los hay, deja esta prueba pendiente, sin modificar la cuenta original.

Antes de crecer, paginar el directorio y evaluar la carga de las consultas de metadatos con un catálogo grande.
