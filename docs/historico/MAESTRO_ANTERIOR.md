# NEXTVOICE — DOCUMENTO MAESTRO

## 1. Visión del proyecto

NextVoice es una plataforma orientada a conectar el mundo profesional
y comunitario de la voz.

Su objetivo es reunir en un mismo entorno a actores y actrices de voz,
locutores, directores, estudios, productoras, empresas y personas
interesadas en el sector.

La plataforma pretende facilitar el descubrimiento, la conexión
profesional, la colaboración y el desarrollo de oportunidades.

## 2. Filosofía

NextVoice debe ser:

- Profesional, pero accesible.
- Visualmente limpia y coherente.
- Fácil de utilizar desde ordenador y móvil.
- Organizada por funcionalidades claramente diferenciadas.
- Escalable, sin anticipar complejidad técnica innecesaria.
- Transparente en las oportunidades profesionales.

La experiencia debe evitar la saturación de información y priorizar
la utilidad real de cada sección.

## 3. Estructura funcional

### Inicio
Punto de entrada y presentación de la actividad de la plataforma.

### Explorar
Espacio de descubrimiento del ecosistema de la voz.

Incluye:
- Profesionales.
- Estudios.
- Comunidad.

### Ofertas
Espacio reservado a convocatorias profesionales remuneradas.

Podrán publicar oportunidades:
- Estudios.
- Productoras.
- Directores.
- Empresas.

Las entidades convocantes definirán las condiciones económicas,
los requisitos y las características de cada proyecto.

No se utilizará este espacio para actividades informales,
reuniones abiertas o propuestas comunitarias.

### Comunidad
Espacio destinado a encuentros, actividades, propuestas,
intercambio y participación de aficionados y profesionales.

La comunidad no debe confundirse con el mercado de trabajo.

### Perfil
Espacio destinado a la identidad y presentación de cada usuario.

Su evolución deberá contemplar las necesidades de los distintos
perfiles del sector.

## 4. Identidad visual

Sistema visual existente:

- Fondo claro: #f4f6f9
- Superficie: #ffffff
- Texto principal: #172333
- Texto secundario: #64748b
- Azul principal: #101e35
- Azul de interacción: #426b91
- Bordes: #e2e8f0

Existe una configuración de tema oscuro mediante variables CSS.

Se priorizarán:
- Jerarquía visual.
- Espacios equilibrados.
- Tarjetas limpias.
- Tipografía legible.
- Diseño adaptable.
- Coherencia entre módulos.

## 5. Arquitectura técnica actual

Tecnologías:
- Next.js 16.5.1
- React 19.3.1
- TypeScript
- Tailwind CSS 4
- App Router

Estructura principal:

src/
  app/
    (plataforma)/
      inicio/
      explorar/
      ofertas/
      perfil/
    globals.css
    layout.tsx
  components/
    navigation/
    layout/
    ui/
  data/

La aplicación utiliza rutas organizadas mediante App Router.

Los datos de demostración se encuentran centralizados en src/data.

## 6. Estado de infraestructura

En la revisión realizada:

- No se ha identificado una base de datos configurada.
- No se ha identificado autenticación implementada.
- No existe todavía un sistema real de publicación de convocatorias.
- No existe todavía un sistema real de candidaturas.

Estas funcionalidades forman parte de las siguientes fases.

No deben presentarse como operativas hasta su implementación.

## 7. Criterios de desarrollo

1. Mantener los módulos independientes.
2. Centralizar los datos compartidos.
3. Reutilizar componentes cuando aporte claridad.
4. Evitar duplicar información.
5. Comprobar TypeScript y ESLint.
6. Ejecutar build de producción antes de cerrar bloques.
7. Utilizar Git para registrar avances.
8. Documentar decisiones y funcionalidades pendientes.
9. No introducir dependencias sin necesidad.
10. Mantener la compatibilidad con escritorio y móvil.

## 8. Hoja de ruta

### Fase 1 — Estructura y experiencia visual
- Navegación principal.
- Inicio.
- Explorar.
- Comunidad.
- Estudios.
- Profesionales.
- Ofertas.
- Perfil.

### Fase 2 — Consolidación funcional
- Completar experiencia de los módulos.
- Definir perfiles y permisos.
- Revisar navegación y relaciones entre secciones.
- Preparar arquitectura de publicación.

### Fase 3 — Infraestructura
- Seleccionar e implementar base de datos.
- Autenticación.
- Gestión de sesiones.
- Perfiles de usuario.
- Roles y permisos.
- Persistencia de información.

### Fase 4 — Funcionalidades profesionales
- Publicación de convocatorias.
- Gestión de convocatorias.
- Presentación de candidaturas.
- Gestión de candidaturas.
- Notificaciones.
- Control de estados.

### Fase 5 — Comunidad y crecimiento
- Participación.
- Actividades.
- Encuentros.
- Interacciones.
- Nuevas herramientas para el ecosistema.

## 9. Control de versiones

Repositorio: nextvoice.

Rama principal: main.

Último hito confirmado al iniciar la nueva sesión:
c33aeb3 — feat: ampliar sistema de convocatorias profesionales

Los nuevos avances deben quedar registrados mediante commits
y sincronizados con origin/main.

## 10. Principio fundamental

NextVoice debe crecer con una arquitectura coherente y una
experiencia sencilla.

No se trata de añadir funcionalidades por añadirlas,
sino de construir un espacio útil para el mundo de la voz.
