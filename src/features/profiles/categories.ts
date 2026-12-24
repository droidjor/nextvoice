// Los identificadores se comparten con los metadatos de registro y profile_categories.
export const professionalCategories = [
  { id: "actor", label: "Actor / Actriz de doblaje", filter: "Actor / Actriz", description: "Doblaje e interpretación." },
  { id: "locutor", label: "Locutor", filter: "Locutores", description: "Publicidad, narración y comunicación." },
  { id: "director", label: "Director", filter: "Directores", description: "Dirección de doblaje." },
  { id: "tecnico", label: "Técnico de sonido", filter: "Técnicos de sonido", description: "Grabación, edición y mezcla." },
  { id: "traductor", label: "Traductor", filter: "Traductores", description: "Traducción audiovisual." },
  { id: "ajustador", label: "Ajustador", filter: "Ajustadores", description: "Adaptación y sincronización de diálogos." },
  // Mantener cuentas anteriores hasta completar el directorio de organizaciones.
  { id: "organization", label: "Organización", filter: "Organizaciones", description: "Estudios, escuelas y sindicatos." },
] as const;

export type Category = (typeof professionalCategories)[number]["id"];

export function categoryLabel(id: string) {
  return professionalCategories.find((item) => item.id === id)?.label ?? id;
}
