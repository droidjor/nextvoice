# 09C · Mi selección

Requiere el parche 09B y la migración 010. No hay SQL nuevo. El acceso es el marcador de la cabecera privada, junto a las tres secciones habituales. En pantallas estrechas queda solo el icono. La ruta es /seleccion.

La lista conserva el orden de guardado, empezando por lo último. Las consultas de la sesión leen marcadores en bloques de 100 y resuelven demos y profesionales en grupos de 32. Solo se muestra una grabación publicada si su titular sigue en el directorio. La consulta se repite al recuperar el foco. Los MP3 se solicitan al pulsar Escuchar mediante la ruta existente. Un archivo ya entregado al navegador no se puede recuperar al retirarlo.

Cuando falta acceso queda un marcador sin título, profesional ni controles de reproducción. Quitar el marcador usa DELETE en /api/guardados y espera confirmación antes de quitar la tarjeta. Eliminar un marcador no elimina la demo. Si el profesional borra el audio definitivamente la clave foránea de 010 elimina los marcadores asociados.

## Prueba pendiente en Ubuntu y móvil

1. En fv06voz confirma que aparece Documental de Voz Prueba aunque Villano sea principal. Prueba narracion sin tilde, categoría Narración y Ver perfil.
2. Guarda Villano también y comprueba el orden, la pausa al escuchar una segunda toma y la persistencia tras recargar.
3. En nv06voz comprueba que la lista es independiente. Retira Documental de la ficha sin eliminarla. Al volver a fv06voz, recarga sin filtros. Debe quedar Demo no disponible en lugar del título y el reproductor.
4. Si mantienes ese marcador y vuelves a publicar la misma toma, debe reaparecer tras recargar. Quita el marcador de Villano y comprueba que Documental sigue guardada. Ninguna de las dos grabaciones se borra.
5. Comprueba el estado vacío en una cuenta sin marcadores y revisa el tamaño de los controles en móvil. Antes de abrirlo a un catálogo grande, evaluar paginación visual o carga progresiva.
