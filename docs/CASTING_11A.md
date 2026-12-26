# 11A · Carpetas dentro de Mi selección

Partir de 10G guardada. Ejecutar las pruebas, lint y build con el servidor detenido. Ejecutar ensayo-11A.sql completo en Supabase antes de instalar 019. El ensayo usa fv06voz y nv06voz, y requiere que nv06voz siga visible con una demo publicada. Crea dos carpetas, prueba acceso cruzado, duplicados, cambios y borrado en una transacción. Simula quitar un marcador de prueba y revierte los cambios. Esperar 11A, true y las cantidades originales de favoritos del fan.

Tras validar, ejecutar 019_carpetas_casting.sql una sola vez. Esperar 019, 2, false, false. Antes de instalar 019, la nueva interfaz no podrá consultar las carpetas ni retirar favoritos. No desplegar la interfaz sin la migración.

## Prueba de aceptación

En Mi selección → Carpetas, crear Serie de animación y Campaña de invierno. Desde Añadir favoritos, añadir Voz Prueba en ambas. Añadir Villano en la primera y Documental en la segunda. Pulsar Ver carpeta y reproducir cada toma. Probar renombrar y recargar. En otra sesión las carpetas no deben aparecer. Intentar quitar Voz Prueba de Profesionales y cancelar tras comprobar que avisa de dos carpetas. Quitar una demo solo de la carpeta. Eliminar una carpeta y comprobar que permanece el favorito.

Las carpetas están disponibles para todas las cuentas con sesión en el piloto. Las referencias a perfiles y demos se añaden por separado. Un perfil sin demo es válido. Guardar una toma no guarda automáticamente al profesional. No se copian audios, nombres de usuario, imágenes ni datos de contacto. Si una referencia deja de ser visible, se muestra como no disponible al recargar. Los totales incluyen referencias no disponibles. Los avisos previos a quitar un favorito reflejan el recuento en ese instante. Probar cambios simultáneos antes de producción.
