# NextVoice · Documento maestro

24 de diciembre de 2026 · Rama de trabajo `develop` · Base revisada `9e0159b`

## Cómo retomar el trabajo

Este documento describe la arquitectura. [Producto](PRODUCTO.md) recoge las decisiones sobre Comunidad, Archivo, Mi perfil, planes y experiencia móvil. Los documentos de [histórico](historico/) describen fases anteriores. El código y las migraciones versionadas deben contrastarse con el entorno en uso.

**Navegación.** La navegación principal contiene Comunidad, Archivo y Mi perfil. El menú superior de escritorio pasa a la parte inferior en móvil. PlatformShell solo organiza la presentación. El layout privado sigue validando la sesión. Ofertas se ha retirado junto con sus datos de ejemplo.

**Identidad visual y especialidades.** Tema violeta oscuro y logo original. La cabecera del perfil presenta los datos propios. El guion del reto es una vista previa sin subidas. Registro, edición y búsqueda usan src/features/profiles/categories.ts. Los identificadores propuestos son tecnico, traductor y ajustador. No hay migración en este parche.

**Siguiente cambio.** Ejecutar docs/COMPROBAR_CATEGORIAS.sql en el editor de Supabase. Es una consulta de metadatos. Verificar los identificadores, restricciones, políticas y el procesamiento de categories durante el registro con una cuenta de prueba antes del despliegue. El alta en Auth envía metadatos, lo cual por sí solo no garantiza que se creen las filas de profile_categories. Las actualizaciones del perfil y de las especialidades siguen siendo operaciones separadas.

 Contrastar las categorías, las consultas y los permisos con Supabase antes de abrir el directorio a visitantes. La búsqueda local ya excluye la ubicación oculta, pero la consulta aún solicita ese campo. La privacidad debe garantizarse también en el origen. Conservar la categoría antigua de organización hasta definir la migración de los registros existentes.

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

## Supabase antes de cambiar permisos

La migración 002 usa is_public y tablas especializadas. La interfaz utiliza profile_visibility, show_location, allow_messages y profile_categories. Aún se desconoce el esquema desplegado. Revisar metadatos de tablas, permisos, vistas, funciones y políticas RLS sin exportar filas de usuarios. Conservar el perfil existente y location. Evitar repetir migraciones. Las ramas de Git pueden compartir base de datos.

La búsqueda actual solicita location incluso si se oculta en pantalla. Corregir el origen de datos antes de abrir el directorio. Probar con dos cuentas ficticias y con visitante anónimo. Comprobar que la ubicación oculta queda fuera tanto de la respuesta como de los resultados de búsqueda.

## Verificación de este cambio

1. Confirmar la rama y revisar los cambios con git status y git diff --stat.
2. Detener el servidor de desarrollo si está activo. Ejecutar npm run lint y npm run build con las variables locales de Supabase configuradas.
3. En una ventana privada abrir /archivo. Debe cargar sin autenticación. /perfil y /comunidad deben redirigir a /login.
4. Iniciar sesión y comprobar el acceso al tablón, a ambos grupos de usuarios, a las tres organizaciones y al perfil sin editar datos.
5. Verificar /explorar/profesionales y /explorar/estudios. Deben abrir los directorios correspondientes. /ofertas debe devolver 404.
6. Comprobar la navegación inferior en móvil y la superior en escritorio. Revisar los cambios antes de confirmar en develop.
