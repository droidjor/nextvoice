# NextVoice · Recuperación técnica

26 de diciembre de 2026 · Piloto privado en desarrollo · Última fase probada 12C2

## Para retomar mañana

Trabajamos en Ubuntu, en `~/proyectos/nextvoice`, con VS Code y la rama `develop`. Windows y Ubuntu intercambian parches por `/media/sf_Nextvoice`. No trabajar directamente sobre la carpeta compartida. El último commit y el estado del remoto se comprueban en Git.

```bash
cd ~/proyectos/nextvoice
git status --short --branch
git log -5 --oneline
git branch -vv
ls -1 supabase/migrations
cat AGENTS.md
```

Si hay cambios sin guardar, revisarlos antes de aplicar nuevos parches. No sobrescribirlos. Leer docs/DOCUMENTO_MAESTRO.md para arquitectura, docs/PRODUCTO.md para decisiones y docs/PLAN_REYES.md para prioridades. La siguiente fase es el ensayo de Comunidad. Mantener el cierre 12C2 como referencia para la reunión.

## Qué funciona hoy

- Next.js 16.5.1, React 19.3.1, TypeScript, Tailwind 4 y Supabase. Ubuntu con Node 24, npm 11, FFmpeg y FFprobe. Conservar .env.local en la máquina. No pegar claves ni exportaciones de usuarios.
- Acceso, edición propia, búsqueda por especialidad y experiencia y ficha profesional visitable con sesión. La palabra «público» en un perfil del directorio todavía requiere iniciar sesión.
- Cuatro demos por profesional en el piloto, MP3 de hasta 30 s y 3 MiB. Subida privada, publicación voluntaria, retirada, edición de título y categoría, orden, principal y escucha desde el directorio.
- Mi selección guarda demos concretas y profesionales por separado. Las carpetas de casting son privadas y permiten escuchar las tomas seguidas.
- Mensajes de texto. Preferencias, solicitud inicial, aceptación, respuesta, historial, rechazo y bloqueo. La conversación visible se consulta unos cuatro segundos después de cada lectura. Al volver a la pestaña se actualiza. La lista se actualiza manualmente. Hay contador, separador de mensajes nuevos y gestión de bloqueos.

## Qué se comprobó

Dos cuentas ficticias, fv06voz como fan privado y nv06voz como profesional visible. No usar la cuenta original para ensayos. Con dos ventanas independientes se comprobó solicitud, aceptación, intercambio, persistencia y actualización automática. Hubo un control con un hilo activo, tres mensajes y dos participantes. Puede haber más mensajes ahora. No borrar el hilo para repetir la prueba.

En Ubuntu se completaron 128 pruebas, lint y build de 12C2. La subida de una portada nueva corrigió el HTTP 422 observado con el WebP anterior. FFmpeg escribe ahora en un fichero temporal. Si una portada antigua tiene longitudes incoherentes, conservar el original y volver a subirlo desde Editar perfil. No se han migrado en bloque las imágenes antiguas.

## Estado de Supabase

| Referencia | Función |
|---|---|
| 002 | Archivo histórico incompatible con la estructura observada. No ejecutarlo. |
| 003 a 006 | Categorías, alta, privacidad, directorio y experiencia |
| 007 a 009 | Demos, cuatro huecos y presentación |
| 010 y 011 | Guardados de demos y profesionales |
| 012 a 014 | Preferencias, conversaciones y primer contacto |
| 015–018 | Bandeja, lectura, inicio de pendientes y gestión de conversaciones |
| 019–020 | Carpetas de casting y guardado directo |
| 021–024 | Biblioteca de vídeo, miniaturas y publicación |
| 025 | Trabajos destacados |
| 026 | Foto y portada WebP |

Este resumen no sustituye al registro de migraciones. No volver a ejecutar SQL de fases cerradas. Para reconstruir en un proyecto nuevo, contrastar antes el esquema de partida. Cambiar de rama no cambia la base de datos. El almacenamiento nextvoice-demos es privado. Mantener nv_chat y nv_contact_api fuera de los esquemas expuestos. Usar nv_first_contact y nv_inbox con sesión. La 015 limita la vista a los últimos 100 hilos y 100 mensajes por hilo.

## Comprobaciones antes de guardar

Con el servidor de desarrollo detenido y las variables locales configuradas, ejecutar desde el repositorio

```bash
node --test tests/*.mjs && npm run lint && npm run build
git diff --cached --check
git diff --cached --stat
```

Para repetir la prueba, abrir /mensajes en ambas sesiones, entrar en el mismo hilo y dejar un borrador en una ventana. Enviar desde la otra. Debe aparecer sin perder el borrador.

## Recuperar el código en otra carpeta

Guardar una copia del bundle verificado fuera de la máquina virtual. En caso de incidencia, sustituir la ruta de ejemplo y elegir una carpeta nueva.

```bash
git clone -b develop /ruta/al/cierre.bundle ~/proyectos/nextvoice-recuperado
cd ~/proyectos/nextvoice-recuperado
git log -3 --oneline
npm ci
```

Restituir la configuración local desde una fuente segura y verificar FFmpeg y FFprobe antes de probar. Crear un clon desde el bundle deja como origen la ruta del fichero. Revisar el remoto antes de sincronizar.

## Datos fuera de Git

Preparar por separado copia de la base de datos, autenticación, configuración y objetos de los buckets privados nextvoice-demos y nextvoice-videos. Fotos y miniaturas están en tablas. Probar una restauración aislada y contrastar permisos, recuentos y reproducción antes de darla por válida.

Un archivo Git bundle conserva la historia confirmada del código. No incluye archivos locales ignorados, cambios sin confirmar, datos de Supabase ni archivos multimedia. Planificar su recuperación por separado antes de abrir el piloto a terceros.
