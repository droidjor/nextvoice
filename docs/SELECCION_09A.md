# 09A · Marcadores privados de demos

Primera entrega de datos. No añade todavía botones ni pantalla de guardados. La prueba funcional del directorio 08J se registra por separado.

## Regla de producto propuesta

Cualquier cuenta con sesión puede marcar una grabación publicada en un perfil del directorio. El marcador es privado y apunta a una toma concreta, aunque otra pase a ser principal. Si se retira la demo, el titular del marcador conserva la referencia y puede quitarla. Si vuelve a publicarse con el mismo identificador se podrá volver a consultar. Si se borra definitivamente, la relación elimina también sus marcadores. Un nuevo archivo en el mismo hueco recibe otro identificador.

## Contrato de la interfaz pendiente

Usar la sesión del usuario. Insertar solo demo_id. Supabase completa owner_id y saved_at. La clave compuesta impide duplicados. Para quitar una selección se borra exclusivamente la fila de saved_demos por demo_id. No se toca voice_demos ni Storage.

Al resolver la selección, comprobar de nuevo que la demo sigue publicada y su profesional aparece en nv_professional_directory. Si deja de estar disponible, ocultar los datos y permitir quitar el marcador. Para escuchar, mantener /api/escuchar, que comprueba la visibilidad antes y después de preparar el audio. No almacenar títulos, URLs de reproducción o copias de los MP3 en la tabla. El marcador no revoca archivos ya descargados.

## Prueba e instalación

Antes de aplicar 010, ejecutar ensayo-09A.sql completo en el editor de pruebas. Requiere nv06voz público con al menos una demo publicada y otra privada, y fv06voz. El ensayo comprueba dos sesiones con permisos authenticated, inserción propia, rechazo de duplicados, demo privada, suplantación del titular, lectura y eliminación cruzadas y retirada del marcador propio. No cambia perfiles, demos ni archivos. Tras ROLLBACK se espera 09A, true y el número de demos de nv06voz.

La migración definitiva se ejecuta una sola vez tras validar el ensayo. Resultado esperado para 010 en orden de columnas, 010, true, true, false, false. No repetir el ensayo una vez creada la tabla. Pendiente comprobar retirada, republicación y borrado en la interfaz con las cuentas de prueba.
