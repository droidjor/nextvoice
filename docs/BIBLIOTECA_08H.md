# 08H · Cuatro demos por profesional

Base de trabajo en develop, dde137d. En la prueba anterior de nv06voz los contadores de registros y objetos pasaron de 1 y 1 a 0 y 0. No se necesitan credenciales nuevas.

## Guía para retomar el trabajo

La pantalla de Mi perfil gestiona la biblioteca. La página de profesionales consulta únicamente las tomas publicadas con la sesión del visitante. El audio se descarga al pulsar reproducir. El ensayo local de la ficha sigue siendo temporal y separado de la biblioteca.

Cada toma tiene un identificador permanente y un hueco del 1 al 4. La ruta de Storage usa el identificador de la toma. Así, al reutilizar un hueco, un botón antiguo de borrado no puede eliminar la nueva grabación. La restricción de PostgreSQL evita que dos subidas reserven el mismo hueco. En caso de conflicto, recarga antes de repetir. Las reservas pendientes de subida o borrado ocupan hueco hasta su limpieza.

Se mantienen los límites de 30 segundos y 3 MiB por MP3. Las demos empiezan en privado. El orden es por hueco. La elección de principal, las categorías y los planes comerciales quedan para otra fase. El límite actual se aplica a todos los profesionales.

## Instalación en la máquina de pruebas

Detén Next.js antes de probar la migración. No debe haber subidas en curso. Aplica el parche en develop y ejecuta las comprobaciones locales.

```bash
node --test tests/*.mjs && npm run lint && npm run build
git diff --cached --check
```

En Supabase SQL Editor ejecuta primero el archivo de ensayo completo de la carpeta compartida. Se genera en Ubuntu desde la migración con el siguiente bloque.

```bash
sed '/^NOTIFY /,$d' supabase/migrations/008_biblioteca_demos.sql > /media/sf_Nextvoice/ensayo-08H.sql &&
printf '%s\n' 'ROLLBACK;' >> /media/sf_Nextvoice/ensayo-08H.sql
```

El ensayo toma un bloqueo breve, aplica temporalmente los cambios de estructura y ejecuta comprobaciones con filas ficticias en una tabla temporal. Termina en ROLLBACK. Si aparece un error, detente y conserva el mensaje. Un resultado sin filas es normal.

Tras el ensayo correcto, ejecuta una sola vez en SQL Editor el archivo completo supabase/migrations/008_biblioteca_demos.sql. Comprueba que devuelve 008, true, true, true, false. Luego inicia Next.js y recarga las pestañas abiertas. La versión antigua del servidor espera una sola demo y es incompatible con la nueva estructura. Si falla la aplicación después de aplicar 008, pausa las subidas y diagnostica antes de cambiar de versión. Nunca elimines tomas para forzar una vuelta atrás.

## Prueba de aceptación pendiente

En nv06voz guarda cuatro MP3 de prueba con títulos distintos. Puede ser el mismo archivo de cinco pitidos. Recarga y comprueba el contador. Publica solo la primera y la tercera. En fv06voz comprueba que solo aparecen esas dos y que al reproducir la tercera se pausa la primera. Retira la primera, recarga la ficha en la otra sesión y comprueba que sigue la tercera. Una copia ya descargada podría seguir reproduciéndose.

En nv06voz prueba a cancelar la eliminación de la segunda. Si es una prueba desechable y tienes el original, elimínala, recarga y sube otra en su lugar. La tercera debe seguir publicada y la nueva debe ser privada. Repite en móvil. Comprueba que la ficha sin sesión pide iniciar sesión. No uses la cuenta original para estas pruebas.

Esta consulta de solo lectura comprueba cantidades de la cuenta de pruebas. Tras completar el recorrido se esperan cuatro registros, una publicación y cuatro objetos.

```sql
SELECT count(*) AS demos,
       count(*) FILTER (WHERE d.status = 'published') AS publicadas,
       (SELECT count(*) FROM storage.objects o
         WHERE o.bucket_id = 'nextvoice-demos'
           AND split_part(o.name,'/',1) = p.id::text) AS archivos
FROM public.profiles p
JOIN public.voice_demos d ON d.profile_id = p.id
WHERE p.username = 'nv06voz'
GROUP BY p.id;
```
