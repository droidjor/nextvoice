# 11B · Acceso directo y colores

Partir de 019 instalada y del ajuste de ESLint de 11A. Con el servidor detenido, verificar el parche y ejecutar ensayo-11B.sql completo en Supabase antes de instalar 020. El ensayo usa fv06voz y nv06voz, requiere una demo publicada y el profesional visible. Dentro de una transacción simula la retirada de un favorito para probar el guardado desde cero, crea una carpeta temporal y comprueba duplicados, colores, recuperación tras error y aislamiento entre cuentas. Termina con ROLLBACK. Esperar 11B, true y los recuentos originales del fan.

Tras validar, ejecutar 020_casting_directo.sql una sola vez. Esperar 020, true, true, false. No iniciar esta versión de la interfaz sin la migración. No se modifican audios ni datos del perfil. Las carpetas existentes empiezan en violeta. La función usa los permisos de la sesión, respeta las políticas de las tablas y confirma el favorito junto con la asociación o revierte la operación.

## Prueba manual

1. Cambiar Planeta Tierra a Salvia. Recargar y verificar ambos colores. Comprobar el nombre y el color en otra sesión de la misma cuenta.
2. En la ficha o directorio reproducir Villano. Abrir la carpeta con el signo más junto al marcador de esa demo. El quinto eco debería indicar «Ya está» si se añadió antes. Cancelar y comprobar que la reproducción sigue.
3. Guardar la toma en una carpeta nueva. Comprobar desde Mi selección que el marcador aparece una vez y que solo se añadió la demo. El botón junto a Guardar perfil añade el perfil por separado.
4. Comprobar que la otra cuenta no ve esas carpetas. Probar también el acceso directo desde las pestañas Demos y Profesionales. Quitar de una carpeta desde su interior conserva el favorito.
5. Revisar botones y textos largos en móvil. El límite de favoritos y la contratación de Premium siguen sin decidir. La reproducción consecutiva queda para 11C.
