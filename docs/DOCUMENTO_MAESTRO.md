# NextVoice · Documento maestro

24 de diciembre de 2026 · Rama de trabajo `develop` · Base revisada `9e0159b`

## Cómo retomar el trabajo

Este documento describe la arquitectura. [Producto](PRODUCTO.md) recoge las decisiones sobre Comunidad, Archivo, Mi perfil, planes y experiencia móvil. Los documentos de [histórico](historico/) describen fases anteriores. El código y las migraciones versionadas deben contrastarse con el entorno en uso.

**Navegación.** La navegación principal contiene Comunidad, Archivo y Mi perfil. El menú superior de escritorio pasa a la parte inferior en móvil. PlatformShell solo organiza la presentación. El layout privado sigue validando la sesión. Ofertas se ha retirado junto con sus datos de ejemplo.

**Identidad visual y especialidades.** Tema violeta oscuro y logo original. La cabecera del perfil presenta los datos propios. El guion del reto es una vista previa sin subidas. Registro, edición y búsqueda usan src/features/profiles/categories.ts. La 003 confirma los identificadores tecnico, traductor y ajustador.

## Registro y privacidad · Paquete 04

- La base comprobada tiene profiles y profile_categories. No repetir 002. Aplicar 004 y comprobar el ensayo temporal antes de ejecutar 005. Registrar por separado qué migraciones se han ejecutado realmente en Supabase.
- La 005 y este cambio de interfaz deben desplegarse juntos. El directorio con sesión solo consulta nv_professional_directory. La vista usa los privilegios de su propietario, limita los resultados a profesionales publicados y devuelve una ubicación nula cuando show_location es falso. No añadir columnas privadas a esa vista.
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
| Privado | /perfil | Perfil propio |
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
| Herramientas | /mensajes, /mensajes/[id], /guardados, /notificaciones, /configuracion, /premium | Cuenta autenticada y permisos por recurso |

Evitar duplicar una URL entre grupos.

## Organización del código

- Mantener `app` para rutas y layouts, `components/ui` para controles reutilizables y `components/navigation` para navegación común. Compartir la configuración entre móvil y escritorio.
- Extraer en `features` cada módulo al migrarlo. Mantener consultas, tipos, reglas y presentación separadas cuando tengan responsabilidades distintas.
- Centralizar límites por plan y aplicarlos también en el servidor. Mantener las reglas independientes de la interfaz para reutilizarlas en una futura aplicación móvil.
- Conservar TypeScript estricto y el alias `@/*` hacia `src/*`. Antes de escribir código, leer AGENTS.md y las guías de la versión instalada de Next.js.
- Preparar traducciones empezando por español de España. Separar idioma de interfaz, ubicación e idiomas profesionales. Considerar es-419, pt-PT, pt-BR y en. Decidir la estrategia de URL antes de publicar fichas.
- Diseñar primero para teléfonos, con barra inferior y tres destinos. Validar también en iPad y ordenador. Evaluar PWA y después React Native según uso real.

## Historial del diagnóstico previo a la 004

La migración 002 usa is_public y tablas especializadas. La interfaz utiliza profile_visibility, show_location, allow_messages y profile_categories. El esquema desplegado difiere del archivo 002. Revisar metadatos de tablas, permisos, vistas, funciones y políticas RLS sin exportar filas de usuarios. Conservar el perfil existente y location. Evitar repetir migraciones. Las ramas de Git pueden compartir base de datos.


## Verificación de este cambio

1. Confirmar la rama y revisar los cambios con git status y git diff --stat.
2. Detener el servidor de desarrollo si está activo. Ejecutar npm run lint y npm run build con las variables locales de Supabase configuradas.
3. En una ventana privada abrir /archivo. Debe cargar sin autenticación. /perfil y /comunidad deben redirigir a /login.
4. Iniciar sesión y comprobar el acceso al tablón, a ambos grupos de usuarios, a las tres organizaciones y al perfil sin editar datos.
5. Verificar /explorar/profesionales y /explorar/estudios. Deben abrir los directorios correspondientes. /ofertas debe devolver 404.
6. Comprobar la navegación inferior en móvil y la superior en escritorio. Revisar los cambios antes de confirmar en develop.
