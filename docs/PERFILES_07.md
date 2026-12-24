# Fase 07 · Fichas profesionales con sesión

La ficha /profesionales/[username] usa la vista nv_professional_directory de la migración 006. No requiere migraciones nuevas. /perfil sigue siendo el editor propio. La URL cambia si se modifica el nombre de usuario. Los enlaces locales de desarrollo solo funcionan donde se pueda abrir ese servidor.

## Prueba manual pendiente

1. Con nv06voz privado, abrir /profesionales/nv06voz desde fv06voz. Debe mostrarse «Perfil no disponible», igual que para /profesionales/fv06voz o un nombre inexistente.
2. En la sesión de nv06voz publicar el perfil con la ubicación oculta. Guardar.
3. En la sesión de fv06voz recargar Comunidad → Usuarios. Buscar nv06voz, pulsar «Ver perfil» y comprobar nombre, especialidades, nivel, presentación e idiomas. Comprobar que no aparecen VillaEnsayo, año de inicio, correo ni edición. Probar «Copiar enlace» y volver a Usuarios.
4. Abrir la misma ficha como nv06voz. «Editar perfil» debe llevar a /perfil. Revisar la cabecera en móvil y escritorio.
5. Sin sesión abrir el enlace. Debe llevar a /login. Volver a privado desde nv06voz y recargar la ficha en la otra sesión. Debe quedar inaccesible.
6. Comprobar que se visualizan bien perfiles sin foto y con biografía vacía.

La fase incluye solo información existente. Pendientes las demos, vídeos, trayectoria, mensajería y guardados.

## 07B · Ficha completa y portada de ensayo

El visitante ve Perfil y Ficha. La presentación completa y la ficha profesional de 07 se conservan al pulsar «Ver ficha completa». La portada resume la información disponible. Los trabajos y demos publicados tendrán prioridad cuando se conecte el almacenamiento.

El titular puede ensayar una demo, un vídeo y un crédito en la ficha visitable de su perfil público. /perfil sigue siendo el editor. Estos ensayos usan memoria del navegador y URL locales temporales. No hay subida, guardado ni publicación. El enlace copiado apunta al perfil sin contenido local. No publicar un perfil real para probarlo, utilizar nv06voz.

1. Abrir la ficha visitable desde nv06voz. Probar cada sección con archivos de prueba. Verificar que «Ver en portada» muestra las selecciones y que la ficha anterior sigue completa.
2. En la otra sesión, fv06voz solo debe ver Perfil y Ficha. Comprobar el enlace copiado y la ausencia de elementos locales.
3. Cambiar o quitar archivos, recargar y comprobar que el ensayo se vacía. Probar el teclado y el móvil.
4. Devolver nv06voz a privado y confirmar que al recargar la ficha deja de estar disponible.
