# 13C2 · Mi participación privada

## Instalación en el piloto

1. Ejecutar el ensayo 13C2 completo en el editor SQL de Supabase con las dos cuentas de prueba. Debe devolver cambios_revertidos y sin_bucket verdaderos. Si falla, revisar antes de continuar. No ejecutar el ensayo después de instalar 027.
2. Una vez validados el ensayo, las pruebas, lint y build, ejecutar una vez 027_borradores_reto.sql. Verificar RLS y servidor activos, acceso directo y anónimo falsos y cero filas.
3. En Storage crear el bucket privado nextvoice-borradores, con límite de 20 MiB (20971520 bytes) y tipos audio/mpeg y video/mp4. No añadir políticas de acceso directo. Verificar con docs/REVISAR_13C2.sql. El servidor usa la configuración privada existente de Supabase.
4. Reiniciar el servidor local. El panel aparece en Comunidad → Ensayar el reto, debajo de las tomas. Comprobar el flujo con fan y profesional. La sala de Studios en Editar perfil sigue siendo local.

## Prueba entre cuentas

- Guardar un MP3 como A en la cuenta fan. Cerrar el ensayo, recargar, abrir el borrador y escucharlo. El otro usuario debe ver su propio panel vacío.
- Guardar un MP4 en la cuenta profesional. Comprobar que el MP3 de la otra cuenta sigue disponible.
- En la cuenta fan, abrir dos pestañas. Sustituir A por B desde la primera. Intentar borrar la versión anterior en la segunda. Debe exigir actualizar. Cancelar una sustitución conserva el archivo.
- Borrar únicamente el borrador de prueba del fan. El profesional conserva el suyo. Comprobar los recuentos y que no cambian la ficha, las demos, los vídeos ni la selección. No se publica nada.

## Alcance y recuperación

Un borrador por cuenta y reto. El servidor identifica al titular por la sesión, comprueba el identificador de la página y solo acepta fan o professional. Se valida el archivo y se guarda una copia procesada. Conservar los originales. Elegir favorita, reproducir o cerrar el ensayo no sube las tomas locales.

La base y Storage se actualizan por separado. Tras una respuesta incierta, actualizar el panel antes de repetir. La nueva versión utiliza otra ruta y solo se retira la anterior después de confirmar el cambio. Si falla la limpieza, se interrumpe el proceso o se pierde la respuesta de la base, pueden quedar objetos privados sin referencia. La consulta de revisión es de solo lectura. Revisar sin cargas en curso y volver a comprobar antes de cualquier intervención manual. No eliminar objetos mediante SQL. Hace falta reconciliación periódica y límites por cuenta antes de ampliar el piloto. La referencia al titular restringe el borrado del perfil mientras conserve un borrador.

Los bundles de Git no contienen la base ni Storage. No hay publicación, votos ni revisión de terceros en esta fase.
