# NextVoice · Recuperación técnica

26 de diciembre de 2026 · Piloto privado en desarrollo · Última fase probada 10E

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

Si hay cambios sin guardar, revisarlos antes de aplicar nuevos parches. No sobrescribirlos. Leer docs/DOCUMENTO_MAESTRO.md para arquitectura, docs/PRODUCTO.md para decisiones y docs/PLAN_REYES.md para prioridades. La siguiente tarea propuesta es 10F, contador de no leídos. No necesita volver a instalar la mensajería.

## Qué funciona hoy

- Next.js 16.5.1, React 19.3.1, TypeScript, Tailwind 4 y Supabase. Ubuntu con Node 24, npm 11, FFmpeg y FFprobe. Conservar .env.local en la máquina. No pegar claves ni exportaciones de usuarios.
- Acceso, edición propia, búsqueda por especialidad y experiencia y ficha profesional visitable con sesión. La palabra «público» en un perfil del directorio todavía requiere iniciar sesión.
- Cuatro demos por profesional en el piloto, MP3 de hasta 30 s y 3 MiB. Subida privada, publicación voluntaria, retirada, edición de título y categoría, orden, principal y escucha desde el directorio.
- Mi selección guarda demos concretas y profesionales por separado. Las carpetas solo están diseñadas.
- Mensajes de texto. Preferencias, solicitud inicial, aceptación, respuesta, historial, rechazo y bloqueo. La conversación visible se consulta unos cuatro segundos después de cada lectura. Al volver a la pestaña se actualiza. La lista se actualiza manualmente. Aún no hay contador ni interfaz de desbloqueo.

## Qué se comprobó

Dos cuentas ficticias, fv06voz como fan privado y nv06voz como profesional visible. No usar la cuenta original para ensayos. Con dos ventanas independientes se comprobó solicitud, aceptación, intercambio, persistencia y actualización automática. Hubo un control con un hilo activo, tres mensajes y dos participantes. Puede haber más mensajes ahora. No borrar el hilo para repetir la prueba.

El ensayo SQL 10D comprobó rechazo, bloqueo y aislamiento y se revirtió antes de instalar 015. No se demostró todo ese recorrido en la interfaz. Pasaron 59 pruebas, lint y build de 10D en Ubuntu. Para 10E pasaron 63 pruebas en la copia de preparación y se confirmó el intercambio automático en el navegador. Revalidar en Ubuntu si falta la salida de compilación de 10E.

## Estado de Supabase

| Referencia | Función |
|---|---|
| 002 | Archivo histórico incompatible con la estructura observada. No ejecutarlo. |
| 003 a 006 | Categorías, alta, privacidad, directorio y experiencia |
| 007 a 009 | Demos, cuatro huecos y presentación |
| 010 y 011 | Guardados de demos y profesionales |
| 012 a 014 | Preferencias, conversaciones y primer contacto |
| 015 | Bandeja instalada y probada. 10E no añadió SQL. |

Este resumen no sustituye al registro de migraciones. No volver a ejecutar SQL de fases cerradas. Para reconstruir en un proyecto nuevo, contrastar antes el esquema de partida. Cambiar de rama no cambia la base de datos. El almacenamiento nextvoice-demos es privado. Mantener nv_chat y nv_contact_api fuera de los esquemas expuestos. Usar nv_first_contact y nv_inbox con sesión. La 015 limita la vista a los últimos 100 hilos y 100 mensajes por hilo.

## Comprobaciones antes de guardar

Con el servidor de desarrollo detenido y las variables locales configuradas, ejecutar desde el repositorio

```bash
node --test tests/*.mjs && npm run lint && npm run build
git diff --cached --check
git diff --cached --stat
```

Para repetir la prueba, abrir /mensajes en ambas sesiones, entrar en el mismo hilo y dejar un borrador en una ventana. Enviar desde la otra. Debe aparecer sin perder el borrador. Evitar rechazar o bloquear ese contacto mientras no haya interfaz de recuperación.

## Próxima sesión

1. Revisar 013_conversaciones.sql, 015_bandeja.sql y src/features/messages/Inbox.tsx. La columna read_at existe. Acordar qué significa leer antes de modificar SQL.
2. Propuesta 10F. Contar solo mensajes ajenos sin leer. Abrir la lista no debe marcarlos. Con el hilo visible, marcar solo los mensajes recibidos que se hayan mostrado. Comprobar dos sesiones, pestaña oculta y mensajes que llegan durante la lectura. Separar solicitudes pendientes de mensajes sin leer.
3. Continuar con 10G, carpetas de casting y piloto de vídeo y destacados. El orden de trabajo está en docs/PLAN_REYES.md.

Un archivo Git bundle conserva la historia confirmada del código. No incluye archivos locales ignorados, cambios sin confirmar, datos de Supabase ni archivos multimedia. Planificar su recuperación por separado antes de abrir el piloto a terceros.
