# Moderación de retos · Piloto 13D

El muro continúa cerrado. Las denuncias de terceros se prepararán al habilitar la lectura de participaciones. La bandeja distingue pendientes y aprobadas y muestra las primeras 50 de cada lista. Se necesita paginación antes de ampliar el piloto. La firma de los participantes no se muestra en esta bandeja. La voz y la imagen pueden identificar al autor.

## Instalación

Mantener pendientes los dos envíos de prueba. Ejecutar el ensayo 13D completo antes de instalar 029. Simula permisos temporalmente y revierte las pruebas. No cambia Storage. Si el ensayo y el código pasan las comprobaciones, ejecutar 029 una vez. Deben quedar cero moderadores y los dos envíos pendientes.

## Conceder el permiso a una tercera cuenta

Comprobar el correo de la cuenta en Authentication y copiar su UUID. No compartirlo en el chat. Verificar que corresponde a la cuenta personal elegida, distinta de las dos del ensayo. Sustituir UUID_DE_LA_CUENTA en los ejemplos. Ejecutar cada consulta por separado en el editor SQL de administración.

Comprobar la identidad antes de dar acceso.

```sql
SELECT username,user_type FROM public.profiles WHERE id='UUID_DE_LA_CUENTA'::uuid;
```

Solo si el resultado coincide, conceder moderación de retos. Se excluyen aquí las cuentas de prueba.

```sql
INSERT INTO public.challenge_moderators(profile_id)
SELECT id FROM public.profiles WHERE id='UUID_DE_LA_CUENTA'::uuid
 AND username NOT IN ('nv06voz','fv06voz')
ON CONFLICT DO NOTHING RETURNING true AS concedido;
```

Revocar el permiso cuando proceda. Una reproducción ya descargada en el navegador puede permanecer en memoria hasta cerrar la bandeja. Las nuevas peticiones vuelven a comprobar la autorización.

```sql
DELETE FROM public.challenge_moderators WHERE profile_id='UUID_DE_LA_CUENTA'::uuid
RETURNING true AS revocado;
```

## Pruebas

1. Abrir Comunidad como fan y profesional. La bandeja no aparece. No se asigna el permiso por tipo de perfil, nombre o alias.
2. En la tercera cuenta, recargar Comunidad y abrir la bandeja. Ver pendientes y reproducir una toma. No se pueden revisar las propias.
3. Aprobar una toma y rechazar la otra seleccionando un motivo. Pulsar Actualizar en Mi participación desde cada cuenta y comprobar los estados.
4. En Ver aprobadas, ocultar una con motivo. Comprobar la explicación en la cuenta del autor. Retirar el envío desde su cuenta debe recuperar la toma privada. Volver a enviarla requiere otra revisión.
5. Dos pestañas no deben poder decidir dos veces sobre el mismo estado. El registro conserva identificador del envío, moderador, acción, motivo y fecha, sin copiar el archivo ni el alias. Acordar la retención del registro antes de abrir pruebas externas.

```sql
SELECT state,count(*) AS envios FROM public.challenge_entries GROUP BY state ORDER BY state;
```
