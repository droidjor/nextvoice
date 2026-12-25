# 09B · Guardar una demo

Requiere 08J y la migración 010 ya aplicada en Supabase. Esta entrega no tiene SQL nuevo ni requiere claves adicionales. El marcador está en la cabecera de cada reproductor publicado y en la demo principal del directorio. La pantalla Mi selección vendrá después.

## Funcionamiento

La interfaz lee únicamente los identificadores guardados correspondientes a las tomas de la pantalla en grupos de 32. Se actualiza al cargar y al recuperar el foco de la ventana. En otro dispositivo, recarga la página para ver cambios. El icono solo cambia al recibir confirmación. Si una petición da un resultado ambiguo, recarga antes de repetir.

PUT y DELETE en /api/guardados usan la sesión del usuario. La cabecera x-nv-profile detecta cambios de cuenta, sin conceder permisos. Solo se inserta demo_id. La eliminación afecta al marcador propio, no a la grabación. La confirmación consulta la fila después de escribir. Los permisos de 010 y el acceso al audio permanecen separados.

## Prueba de aceptación pendiente

1. Con fv06voz en Comunidad → Usuarios busca nv06voz. Si Villano sigue como principal, pulsa reproducir y luego el marcador. Debe quedar relleno sin interrumpir el audio. Recarga para comprobar persistencia.
2. En la ficha debe verse marcada la misma toma. Marca Documental, quita Villano y comprueba al recargar que solo Documental está marcada. En el directorio el botón corresponde siempre a la principal.
3. En otra sesión con nv06voz, abre la ficha visitable. No debe mostrar la selección de fv06voz. Si marcas una toma como profesional, el marcador es independiente.
4. Si cambias de principal, el marcador debe seguir a la grabación original. Para probar una retirada usa una ficha de visitante sin haber guardado esa toma antes. Retírala como titular y comprueba que el botón antiguo no confirma una nueva alta.
5. Comprueba en móvil los controles de reproducción, pulsación y enfoque. Los dos perfiles pueden quitar sus propios marcadores sin afectar los MP3.

Para verificar la selección del fan de prueba sin mostrar datos de otras cuentas, ejecuta esta consulta de solo lectura en SQL Editor.

```sql
SELECT count(*) AS guardadas
FROM public.saved_demos s
JOIN public.profiles p ON p.id = s.owner_id
WHERE p.username = 'fv06voz';
```
