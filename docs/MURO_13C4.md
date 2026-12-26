# 13C4 · Muro del doblaje

## Instalación del piloto

Partir de 029 y 13D1 con un moderador, una toma aprobada y otra oculta de las dos cuentas de prueba. Ejecutar ensayo-13C4.sql completo en el editor de administración. La transacción simula firmas, bloqueos, denuncias, ocultación y retirada. Revierte todo sin escribir en Storage. Esperar true, 1, 1 y 2.

Con las pruebas, lint y build correctos, aplicar 030_muro_reto.sql una sola vez antes de abrir la aplicación actualizada. La bandeja de moderación también necesita 030. No cambiar el bucket. El resultado esperado es servidor true, acceso directo false, anónimo false, una aprobada y cero denuncias.

## Comprobar con tres sesiones

1. Como Jorge, abrir Comunidad y pulsar Ver participaciones. Debe verse una toma. Reproducirla. Enviar una denuncia de prueba y actualizar el muro. La denuncia se conserva y la toma sigue disponible.
2. En Moderación de retos, Ver aprobadas, comprobar motivo y recuento. La decisión de ocultar es manual. Dejar la toma aprobada para la demo.
3. Como participante, comprobar la firma elegida. Solo la cuenta autora ve «Tu toma» y no puede denunciarla. La cuenta de la toma oculta conserva su borrador en Mi participación.
4. Si se prueba un bloqueo entre los participantes, actualizar el muro en las dos cuentas y comprobar que ninguno ve la toma del otro. Deshacer el bloqueo al terminar. Probar también en móvil.

## Alcance

Solo miembros con sesión. La firma usa el alias del momento del envío, incluso en perfiles privados, sin enlazar la ficha. La participación sin alias puede ser reconocible por la voz o la imagen. Se comprueba visibilidad al listar, antes y después de descargar y al denunciar. Una copia ya entregada no se puede recuperar. Cerrar el muro o actualizarlo libera el reproductor.

Una denuncia por cuenta y envío. Se conserva el primer motivo hasta retirar el envío. El moderador ve motivos y recuento, sin la identidad de quien denuncia. No hay cierre separado de denuncias en esta versión. El historial de decisiones de 029 se mantiene.

El muro muestra las 50 aprobadas más recientes por fecha de envío. Moderación destaca las denunciadas entre las primeras 50 de cada lista. Antes de ampliar el piloto, añadir paginación, una bandeja específica de denuncias con resolución y límites de frecuencia. Revisar en reunión el tratamiento de cambios de alias y la conservación de datos.
