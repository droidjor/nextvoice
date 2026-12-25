# 10A · Preferencias de primer contacto

Acuerdo B y C. Al abrir el contacto de una ficha profesional pública, el receptor decide cómo quiere recibir nuevos contactos. El selector está en Mi perfil > Privacidad y seguridad y se guarda con el perfil. El ajuste general allow_messages sigue teniendo prioridad y la migración conserva su valor. Si el perfil se oculta, la ficha deja de admitir inicios de conversación. Los aficionados siguen sin tener ficha pública.

| Modo | Profesional | Aficionado |
|---|---|---|
| Estándar | Directo | Solicitud |
| Solicitud para todos | Solicitud | Solicitud |
| Solo profesionales | Directo | Cerrado |
| Mensajes desactivados | Cerrado | Cerrado |

La vista previa indica el comportamiento previsto. Esta fase solo guarda la preferencia. Todavía no existen conversaciones ni notificaciones. Una cuenta profesional es una declaración durante el registro, no una acreditación.

## Instalación y comprobación

Con 09D guardada, detén la app. Aplica el parche y prueba con node --test tests/*.mjs, npm run lint y npm run build. Ejecuta ensayo-10A.sql entero antes de 012. Cambia temporalmente solo las preferencias de la cuenta profesional de pruebas y verifica lectura y escritura cruzadas. Termina en ROLLBACK. Si falla, detente y revisa el mensaje. El recuento final corresponde a los marcadores actuales de fv06voz.

Tras el ensayo correcto, aplica una sola vez supabase/migrations/012_preferencias_contacto.sql. Resultado esperado en orden de columnas, 012, true, true, false, false. No arranques el código nuevo contra una base sin 012. Vuelve a abrir la ficha propia en nv06voz, guarda cada opción y recarga. Desactiva los mensajes y comprueba que la preferencia sigue al volver a activarlos. Restaura la elección deseada. No uses la cuenta original para las pruebas.

## Antes de permitir envíos

Comprobar sesión y destinatario en servidor, descartar autocontacto, aplicar bloqueos en ambos sentidos y comprobar de nuevo la visibilidad y la preferencia al iniciar. Evitar duplicar solicitudes por pareja, limitar frecuencia y no permitir un segundo mensaje hasta que se acepte una solicitud. Definir qué información mínima de un aficionado verá el destinatario antes de enviar. No exponer correo ni ubicación privada. Reservar el acceso al contenido a participantes y probar con una tercera cuenta. Acordar qué ocurre con conversaciones existentes al cambiar preferencias.

## Reunión

Probar la maqueta independiente de carpetas. Pedir al director que elija una voz para dos proyectos, quite una demo de una carpeta y explique si prefiere organizar primero por producción o por personaje. Las carpetas y las notas no están implantadas en la aplicación.
