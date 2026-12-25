# 09D · Profesionales guardados

Base 09C. La captura del 25 de diciembre muestra Villano y Documental en Mi selección. Esas dos demos tienen marcadores independientes. Guardar a Voz Prueba añade una referencia al perfil y no crea ni quita marcadores de audio.

## Instalación

Con 09C guardada en develop, detén el servidor y aplica el parche. Ejecuta las pruebas, lint y build. El ensayo separado ensayo-09D.sql debe ejecutarse entero en el entorno de pruebas antes de 011. Requiere nv06voz público y fv06voz de tipo fan. El ensayo termina con ROLLBACK y devuelve el número de demos guardadas por el fan. No modifica las demos ni los perfiles.

Si pasan las comprobaciones y el ensayo, ejecuta una vez supabase/migrations/011_profesionales_guardados.sql completo en Supabase. Se esperan 011, true, true, false y false. No repitas el ensayo tras instalarla. Arranca la nueva versión y recarga ambas sesiones.

## Diseño

El marcador de profesional almacena dos identificadores y la fecha. Solo se puede añadir un perfil profesional visible en el directorio, distinto del titular. El acceso a la identidad del profesional sigue pasando por nv_professional_directory. Si deja de aparecer, se conserva un marcador sin información personal que se puede quitar. Al borrar la cuenta o el perfil se elimina su relación. Las selecciones de perfiles y demos se administran por separado. Los profesionales pueden guardarse sin haber publicado audio.

## Validación pendiente

1. Desde fv06voz guarda el perfil de nv06voz en el directorio. Abre la ficha y comprueba que el botón indica Perfil guardado.
2. En Mi selección cambia entre Demos y Profesionales. Comprueba que siguen ambas demos y que Voz Prueba aparece una vez. Busca nv06voz y una especialidad. Abre la ficha.
3. En nv06voz confirma que no aparece el botón para guardarse a sí mismo y que no se muestra la lista del fan.
4. Si ocultas temporalmente el perfil de prueba, recarga la lista del fan. Debe quedar Perfil no disponible sin identidad ni enlace. Restaura la visibilidad y vuelve a comprobar.
5. Quita el profesional de la lista, recarga y verifica que ambas demos siguen guardadas. Si quieres, guarda el perfil otra vez. Revisa la disposición en móvil.
