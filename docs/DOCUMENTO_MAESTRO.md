# NextVoice · Documento maestro

26 de diciembre de 2026 · Rama de trabajo `develop` · Piloto 12C2 · Última migración comprobada 026

## Cómo retomar el trabajo

Para continuar, empezar por [Recuperación técnica](RECUPERACION.md) y el [plan de Reyes](PLAN_REYES.md).

Este documento describe la arquitectura. [Producto](PRODUCTO.md) recoge las decisiones sobre Comunidad, Archivo, Mi perfil, planes y experiencia móvil. Los documentos de [histórico](historico/) describen fases anteriores. El código y las migraciones versionadas deben contrastarse con el entorno en uso.

**Navegación.** La navegación principal contiene Comunidad, Archivo, Mensajes y Mi perfil. Mi selección tiene un acceso independiente. El menú superior de escritorio pasa a la parte inferior en móvil. PlatformShell solo organiza la presentación. El layout privado sigue validando la sesión. Ofertas se ha retirado junto con sus datos de ejemplo.

**Identidad visual y especialidades.** Tema violeta oscuro y logo original. La cabecera del perfil presenta los datos propios. El guion del reto es una vista previa sin subidas. Registro, edición y búsqueda usan src/features/profiles/categories.ts. La 003 confirma los identificadores tecnico, traductor y ajustador.

## Registro y privacidad · Paquete 04

- La base comprobada tiene profiles y profile_categories. No repetir 002. Las fases de alta y directorio ya se han probado. Registrar por separado qué migraciones se han ejecutado realmente en Supabase.
- El directorio con sesión solo consulta nv_professional_directory. La vista usa los privilegios de su propietario, limita los resultados a profesionales publicados y devuelve una ubicación nula cuando show_location es falso. No añadir columnas privadas a esa vista.
- El acceso directo de las cuentas con sesión se limita a sus propias filas. El alta se reserva al trigger. Los aficionados solo pueden guardar un perfil privado. Las cuentas nuevas tienen la ubicación oculta por defecto. Los valores existentes se conservan.
- El tipo de usuario se sigue eligiendo al registrarse. No acredita profesión ni otorga privilegios de administración. Revisar otras funciones y vistas accesibles antes de abrir el directorio a visitantes.
- Comprobar con dos cuentas ficticias que un profesional público se encuentra por especialidad y que su ubicación oculta no llega en la respuesta. Verificar que pasar el perfil a privado lo retira del directorio y que el propietario mantiene el acceso a su ficha. Verificar también el registro real de un aficionado. No probar con el único perfil real.

## Rutas actuales

| Grupo | URL | Estado |
|---|---|---|
| Público | / | Portada con acceso al registro, inicio de sesión y Archivo |
| Público | /archivo | Presentación del catálogo, sin datos ni buscador todavía |
| Autenticación | /login, /registro | Inicio de sesión y alta |
| Privado | /comunidad | Tablón con cuatro modalidades de participación en preparación |
| Privado | /comunidad/usuarios | Buscador de profesionales existente |
| Privado | /comunidad/usuarios/aficionados | Página informativa sin datos personales |
| Privado | /comunidad/organizaciones | Estudios, con subrutas /escuelas y /sindicatos en preparación |
| Privado | /perfil | Vista propia y cierre de sesión |
| Privado | /perfil/editar | Datos, privacidad, identidad visual y biblioteca profesional |
| API | /api/mi-video, /api/ver-video, /api/mi-imagen | Vídeos y portadas con sesión |
| Privado | /profesionales/[username] | Ficha, demos publicadas, favoritos y contacto |
| Privado | /seleccion | Demos y profesionales guardados |
| Privado | /mensajes | Solicitudes y conversaciones privadas |
| API | /api/mi-demo, /api/escuchar, /api/guardados | Gestión de audio, escucha y favoritos con sesión |
| Privado | /inicio | Redirección a /comunidad |

Las URL anteriores de Explorar redirigen temporalmente a las nuevas secciones. Las páginas de Ofertas han dejado de existir.

El proxy mantiene la sesión. Los clientes de Supabase están en `src/lib/supabase`. Conservar la separación de cliente y servidor. Mantener `src/app/layout.tsx` y `globals.css` en la raíz.

## Mapa de destino

| Área | Rutas previstas | Acceso previsto |
|---|---|---|
| Comunidad | /comunidad, /comunidad/usuarios, /comunidad/organizaciones | Directorio de profesionales publicados y organizaciones abierto. Mantener privados a los aficionados. Decidir qué publicaciones del tablón son públicas |
| Participación | /comunidad/eventos/[id], /comunidad/retos/[id], /comunidad/actividades/[id], /comunidad/encuentros/[id] | Lectura según visibilidad. Crear, apuntarse y reaccionar con sesión |
| Archivo | /archivo y fichas de profesionales, obras y personajes por slug | Consulta pública independiente de la cuenta |
| Compartir | /u/[username], /v/[id] | Solo perfiles y vídeos autorizados. Comprobar visibilidad también al servir el archivo |
| Mi perfil | /perfil, /perfil/editar, /perfil/multimedia, /perfil/trayectoria, /perfil/insignias | Propietario |
| Herramientas | /mensajes/[id], /notificaciones, /configuracion, /premium | Cuenta autenticada y permisos por recurso |

Evitar duplicar una URL entre grupos.

## Organización del código

- Mantener `app` para rutas y layouts, `components/ui` para controles reutilizables y `components/navigation` para navegación común. Compartir la configuración entre móvil y escritorio.
- Extraer en `features` cada módulo al migrarlo. Mantener consultas, tipos, reglas y presentación separadas cuando tengan responsabilidades distintas.
- Centralizar límites por plan y aplicarlos también en el servidor. Mantener las reglas independientes de la interfaz para reutilizarlas en una futura aplicación móvil.
- Conservar TypeScript estricto y el alias `@/*` hacia `src/*`. Antes de escribir código, leer AGENTS.md y las guías de la versión instalada de Next.js.
- Preparar traducciones empezando por español de España. Separar idioma de interfaz, ubicación e idiomas profesionales. Considerar es-419, pt-PT, pt-BR y en. Decidir la estrategia de URL antes de publicar fichas.
- Diseñar primero para teléfonos, con barra inferior y cuatro destinos. Validar también en iPad y ordenador. Evaluar PWA y después React Native según uso real.

## Historial del diagnóstico previo a la 004

La migración 002 usa is_public y tablas especializadas. La interfaz utiliza profile_visibility, show_location, allow_messages y profile_categories. El esquema desplegado difiere del archivo 002. Revisar metadatos de tablas, permisos, vistas, funciones y políticas RLS sin exportar filas de usuarios. Conservar el perfil existente y location. Evitar repetir migraciones. Las ramas de Git pueden compartir base de datos.


## Verificación de este cambio

1. Confirmar la rama y revisar los cambios con git status y git diff --stat.
2. Detener el servidor de desarrollo si está activo. Ejecutar npm run lint y npm run build con las variables locales de Supabase configuradas.
3. En una ventana privada abrir /archivo. Debe cargar sin autenticación. /perfil y /comunidad deben redirigir a /login.
4. Iniciar sesión y comprobar el acceso al tablón, a ambos grupos de usuarios, a las tres organizaciones y al perfil sin editar datos.
5. Verificar /explorar/profesionales y /explorar/estudios. Deben abrir los directorios correspondientes. /ofertas debe devolver 404.
6. Comprobar la navegación inferior en móvil y la superior en escritorio. Revisar los cambios antes de confirmar en develop.

## Experiencia y filtros · Paquete 05

La 006 se verificó en Supabase. Las comprobaciones posteriores de acceso y escritura entre cuentas están en [Privacidad](PRIVACIDAD_06.md).

El nivel se calcula por año natural de inicio declarado, sin verificación profesional ni relación con Premium. Emergente cubre 0–4 años, Profesional 5–19 y Consolidado desde 20. Si falta el año, se omite la insignia. La vista del directorio devuelve solo el nivel, junto a los filtros aplicables. Al guardar tras retirar una especialidad se vacían sus campos exclusivos.

Pruebas de regresión con cuentas ficticias independientes y sesiones separadas

1. Registrar un profesional y un aficionado. Verificar que el perfil privado no figura en el directorio y que el aficionado carece de campos profesionales.
2. Publicar el profesional de prueba con ubicación oculta y dos especialidades. Desde la otra cuenta, comprobar filtros, nivel y ausencia del año y la ubicación en la respuesta del directorio. Confirmar que no se puede leer o modificar la fila ajena en profiles.
3. Volver a privado y recargar la otra sesión. Comprobar que desaparece el perfil y que sin sesión no se obtiene el directorio.
4. En móvil comprobar nombres largos, año vacío, tema claro y oscuro, y cambio de filtros entre profesiones. El filtrado opera sobre las filas descargadas. Preparar paginación en servidor antes de crecer.

## Fase 06 — Privacidad entre usuarios

Estado: pruebas previstas superadas.

- Migración 006 aplicada.
- Registro profesional y aficionado comprobado.
- Confirmación de correo comprobada.
- Persistencia de perfiles comprobada.
- Directorio y filtros comprobados.
- Lectura con perfil público: 8/8.
- Lectura con perfil privado: 8/8.
- Escritura entre cuentas comprobada mediante ensayo reversible.
- Cuenta original preservada.

Usuarios ficticios de prueba:
- nv06voz (profesional).
- fv06voz (aficionado).

Próxima fase: perfiles profesionales visitables.

## Módulos operativos tras la fase 06

- [Fichas profesionales](PERFILES_07.md) y [biblioteca de demos](BIBLIOTECA_08H.md). La prueba local de audio y la subida persistente son acciones distintas. Revisar la [presentación](PRESENTACION_08I.md) y la [escucha en el directorio](DIRECTORIO_08J.md).
- [Mi selección](SELECCION_09C.md) y [profesionales guardados](PERFILES_GUARDADOS_09D.md). Los marcadores apuntan al recurso original. Las [carpetas privadas](CASTING_11A.md) admiten [colores y guardado directo](CASTING_11B.md) y [escucha consecutiva](CASTING_11C.md).
- Mensajes. [Preferencias](MENSAJERIA_10A.md), [modelo privado](MENSAJERIA_10B.md), [primer contacto](CONTACTO_10C.md), [bandeja](BANDEJA_10D.md) y [actualización automática](MENSAJES_10E.md). Las instrucciones de instalación de esas fases son históricas en el entorno actual.
- Mensajería 016–018. Contadores, inicio de mensajes nuevos, envío con Enter en escritorio y [gestión de bloqueos](PRIVACIDAD_10G.md).
- Vídeos 021–024. [Cuatro plazas](VIDEOS_12A4.md), [miniaturas](MINIATURAS_12A5.md) y [publicación voluntaria](PUBLICACION_12A6.md). Los objetos siguen en un bucket privado.
- [Destacados](DESTACADOS_12B.md) e [identidad](IDENTIDAD_12C.md). Cada profesional puede ordenar tres créditos con multimedia opcional. El micrófono violeta es la portada por defecto si no hay imagen propia ni URL anterior.
- Antes de abrir el servicio, revisar paginación, carga de las consultas periódicas, recuperación de cuentas y datos, moderación, permisos y comportamiento en móvil. El piloto aún no acredita preparación para producción.
