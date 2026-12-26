# Piloto de vídeo privado · 021

Ejecutar primero el ensayo 12A2 completo en una consulta independiente. Comprobar la reversión de tabla y función y la ausencia del bucket. Si hay errores, detenerse. La migración 021 es para la instalación posterior, una sola vez y antes de crear el bucket.

Un único clip por profesional, incluidas las reservas y eliminaciones pendientes. El servidor obtiene el titular de la sesión verificada, valida el medio real y reserva una fila. La ruta prevista es nextvoice-videos/<profile_id>/<id>.mp4. Confirmar como private solo tras completar la subida. Solo el propietario puede consultar su fila privada desde una sesión de usuario. Para borrar, marcar deleting, retirar el objeto con la API y después eliminar la fila. Reconciliar fallos antes de reutilizar la plaza.

El bucket se configura por separado en Storage, privado, video/mp4 y 20971520 bytes. El ensayo solo simula metadatos. Antes de abrir el piloto comprobar reproducción, acceso cruzado, falta de sesión, interrupción y borrado con archivos reales. La vista previa del navegador no valida el contenido en servidor.
