# NEXTVOICE — MÓDULO DE OFERTAS

## 1. Objetivo

Ofertas es el espacio de NextVoice destinado exclusivamente
a oportunidades profesionales remuneradas relacionadas
con el mundo de la voz.

Debe conectar entidades convocantes con profesionales
interesados en participar en proyectos reales.

## 2. Quién puede convocar

Tipos de convocante contemplados:

- Estudio.
- Productora.
- Director.
- Empresa.

La arquitectura contempla estos perfiles mediante PublisherType.

La futura publicación deberá estar vinculada a un usuario
identificado y autorizado.

## 3. Qué se puede publicar

Convocatorias de trabajo profesional remunerado.

Ejemplos:
- Doblaje.
- Locución.
- Publicidad.
- Audiolibros.
- Videojuegos.
- Narración.
- Otros proyectos relacionados con la voz.

No se utilizará Ofertas para:
- Reuniones informales.
- Encuentros comunitarios.
- Actividades recreativas.
- Propuestas sin carácter profesional.
- Colaboraciones voluntarias presentadas como oportunidades laborales.

Estos contenidos corresponden a Comunidad.

## 4. Condiciones de publicación

La entidad convocante deberá indicar:

- Título del proyecto.
- Categoría.
- Descripción.
- Tipo de trabajo.
- Ubicación.
- Modalidad.
- Disponibilidad.
- Fecha límite.
- Condiciones económicas.
- Requisitos profesionales.

Las condiciones económicas y los requisitos serán definidos
por quien publica.

NextVoice no debe inventar ni establecer tarifas universales
en esta fase.

La exigencia de remuneración es un principio del módulo,
pero no existe todavía un umbral económico mínimo implementado.

## 5. Modelo de datos actual

Archivo:
src/data/offers.ts

Tipos existentes:

### PublisherType

- Estudio
- Productora
- Director
- Empresa

### OfferStatus

- Abierta
- Cerrada
- Finalizada

### Offer

Campos:

- id
- category
- title
- publisher
- publisherType
- status
- location
- modality
- description
- projectType
- availability
- deadline
- remuneration
- remunerationDetails
- requirements

Los datos actuales son ejemplos estáticos de demostración.

## 6. Funcionalidades implementadas

### Listado

Ruta:
src/app/(plataforma)/ofertas/page.tsx

Incluye:
- Cabecera de presentación.
- Información para futuros convocantes.
- Buscador.
- Filtros por categoría.
- Contador de resultados.
- Tarjetas de convocatorias.
- Información de ubicación y modalidad.
- Condiciones económicas.
- Acceso a fichas individuales.
- Mensaje de resultados vacíos.

### Ficha individual

Ruta:
src/app/(plataforma)/ofertas/[id]/page.tsx

Incluye:
- Identificación de la convocatoria.
- Estado.
- Entidad convocante.
- Descripción.
- Información del proyecto.
- Condiciones económicas.
- Requisitos profesionales.
- Acceso visual a futura candidatura.

### Datos centralizados

La función getOfferById permite recuperar una convocatoria
mediante su identificador.

## 7. Funcionalidades pendientes

### Publicación
- Formulario de publicación.
- Validación de campos.
- Identificación del convocante.
- Edición y eliminación.
- Persistencia en base de datos.

### Candidaturas
- Presentación de candidatura.
- Asociación con perfiles profesionales.
- Envío de demos y material.
- Gestión por parte del convocante.
- Estados de candidatura.
- Notificaciones.

### Gestión de convocatorias
- Apertura y cierre.
- Finalización.
- Control de fechas.
- Visibilidad según estado.
- Moderación y revisión.

### Seguridad
- Autenticación.
- Permisos por rol.
- Protección de datos.
- Control de acceso.
- Validación en servidor.

## 8. Criterios de experiencia

- Diseño profesional y sobrio.
- Información económica visible.
- Requisitos fáciles de localizar.
- Búsqueda sencilla.
- Filtros claros.
- Adaptación móvil.
- No saturar las tarjetas.
- Mantener coherencia con el sistema visual global.

## 9. Estado técnico

La primera implementación utiliza datos estáticos.

No existe todavía publicación real ni persistencia.

Los botones de publicación y candidatura no deben activarse
hasta que estén implementados sus correspondientes sistemas.

## 10. Próximas fases recomendadas

1. Validar visualmente el listado y las fichas.
2. Consolidar los campos definitivos del modelo.
3. Definir los perfiles y permisos de publicación.
4. Elegir infraestructura de base de datos y autenticación.
5. Implementar publicación.
6. Implementar candidaturas.
7. Implementar gestión y notificaciones.
8. Realizar pruebas de seguridad y funcionamiento.

## 11. Decisión funcional fundamental

Ofertas representa el mercado profesional de NextVoice.

Comunidad representa la participación, los encuentros
y las actividades abiertas.

Ambos espacios pueden relacionarse, pero no deben mezclarse.
