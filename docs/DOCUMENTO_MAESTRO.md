# NextVoice · Documento maestro

24 de diciembre de 2026 · Rama de trabajo `develop` · Base revisada `9e0159b`

## Cómo retomar el trabajo

Este documento describe la arquitectura. [Producto](PRODUCTO.md) recoge las decisiones sobre Comunidad, Archivo, Mi perfil, planes y experiencia móvil. Los documentos de [histórico](historico/) describen fases anteriores. El código y las migraciones versionadas deben contrastarse con el entorno en uso.

**Primer cambio.** Se reorganizan las rutas existentes por acceso y se mantiene el contenido de cada página. Se conserva el layout raíz. La navegación antigua sigue activa hasta completar su sustitución. El rediseño, el Archivo y los vídeos compartidos siguen pendientes.

**Siguiente cambio.** Definir el acceso a cada consulta, contrastar el esquema de Supabase y preparar la navegación de tres pestañas. Probar primero en móvil. Posponer la implementación del reto hasta tener la estructura y los permisos resueltos.

## Acceso después de reorganizar las carpetas

Los grupos entre paréntesis organizan el código. Las URL permanecen iguales. La comprobación de sesión sigue en el layout de `(privado)`. Cada operación sobre datos necesita autorización propia.

| Grupo en src/app | Rutas actuales | Comportamiento |
|---|---|---|
| (publico) | / | Presentación |
| (autenticacion) | /login, /registro | Acceso y alta |
| (privado) | /inicio, /perfil | Inicio redirige a /explorar. Perfil propio con sesión |
| (privado) | /explorar y subrutas de comunidad, estudios y profesionales | Requieren sesión durante la transición |
| (privado) | /ofertas, /ofertas/[id] | Demostración antigua pendiente de retirar |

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

Cuando se implemente Comunidad, adaptar el destino tras el login y los enlaces antiguos. Retirar Ofertas de rutas, navegación, portada y datos de prueba en el mismo cambio. Verificar los enlaces entrantes antes de retirar rutas. Evitar duplicar una URL entre grupos.

## Organización del código

- Mantener `app` para rutas y layouts, `components/ui` para controles reutilizables y `components/navigation` para navegación común. Compartir la configuración entre móvil y escritorio.
- Extraer en `features` cada módulo al migrarlo. Comenzar por compartir las categorías entre perfil y directorio. Mantener consultas, tipos, reglas y presentación separadas cuando tengan responsabilidades distintas.
- Centralizar límites por plan y aplicarlos también en el servidor. Mantener las reglas independientes de la interfaz para reutilizarlas en una futura aplicación móvil.
- Conservar TypeScript estricto y el alias `@/*` hacia `src/*`. Antes de escribir código, leer AGENTS.md y las guías de la versión instalada de Next.js.
- Preparar traducciones empezando por español de España. Separar idioma de interfaz, ubicación e idiomas profesionales. Considerar es-419, pt-PT, pt-BR y en. Decidir la estrategia de URL antes de publicar fichas.
- Diseñar primero para teléfonos, con barra inferior y tres destinos. Validar también en iPad y ordenador. Evaluar PWA y después React Native según uso real.

## Supabase antes de cambiar permisos

La migración 002 usa is_public y tablas especializadas. La interfaz utiliza profile_visibility, show_location, allow_messages y profile_categories. Aún se desconoce el esquema desplegado. Revisar metadatos de tablas, permisos, vistas, funciones y políticas RLS sin exportar filas de usuarios. Conservar el perfil existente y location. Evitar repetir migraciones. Las ramas de Git pueden compartir base de datos.

La búsqueda actual solicita location y filtra por ella incluso si se oculta en pantalla. Corregir el origen de datos antes de abrir el directorio. Probar con dos cuentas ficticias y con visitante anónimo. Comprobar que la ubicación oculta queda fuera tanto de la respuesta como de los resultados de búsqueda.

## Verificación de este cambio

1. Confirmar la rama y revisar los cambios con git status y git diff --stat.
2. Detener el servidor de desarrollo si está activo. Ejecutar npm run lint y npm run build con las variables locales de Supabase configuradas.
3. Abrir /, /registro y /login sin sesión. Confirmar que /perfil redirige a /login.
4. Iniciar sesión con la cuenta existente. Comprobar /inicio, /explorar y /perfil sin editar datos.
5. Revisar el resultado antes de confirmar cambios en develop. Mantener credenciales y archivos de entorno fuera del repositorio.
