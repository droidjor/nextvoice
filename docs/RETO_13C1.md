# 13C1 · Escena del reto

En Comunidad, Ensayar el reto prepara El Quinto Eco sin doblaje. Pulsar reproducir para comenzar. Quitar escena permite practicar solo con el guion. Elegir MP4 local cambia la referencia sin subirla. Abrir escena del reto recupera la original. Las tomas A y B siguen siendo locales e independientes.

El servidor Node lee una copia fija en ~/.local/share/nextvoice/retos/el-quinto-eco.mp4 de la cuenta que ejecuta NextVoice. Comprueba la sesión y la huella del archivo antes de entregar el vídeo. No hay migraciones ni escrituras en Storage. El piloto lee el archivo completo en memoria para verificarlo incluso en peticiones parciales. Revisar la distribución antes de escalar.

La copia queda fuera de Git y de los bundles. Conservar NextVoice-El-quinto-eco-para-doblar.mp4 aparte. Al cambiar de equipo, ejecutar el instalador con --solo-escena junto al original como usuario del servidor. Para otro tipo de despliegue habrá que proporcionar el archivo al servidor o usar almacenamiento privado. No se usa el contenido de ninguna ficha profesional.

Comprobar con una cuenta fan y otra profesional. Probar avance, retroceso, cambio de referencia, cierre y reapertura. Sin sesión, /api/escena-reto debe responder 401. El reto aún no recibe participaciones.
