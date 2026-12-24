export const levels = ["Emergente", "Profesional", "Consolidado"] as const;
export type Level = (typeof levels)[number];

export function experience(start: number | null, year: number): Level | null {
  if (!start || !Number.isInteger(start) || start < 1900 || start > year) return null;
  const years = year - start;
  return years >= 20 ? "Consolidado" : years >= 5 ? "Profesional" : "Emergente";
}

export const choices = {
  availability: ["Disponible", "Consultar", "No disponible"],
  voice_sex: ["Masculino", "Femenino"],
  voice_tones: ["Agudo", "Medio", "Grave"],
  voice_ages: ["Infantil", "Juvenil", "Adulta", "Madura"],
  sound_skills: ["Grabación", "Edición", "Mezcla", "Posproducción"],
};

export const captions = {
  availability: "Disponibilidad", languages: "Idiomas", voice_sex: "Sexo",
  voice_tones: "Tono de voz", voice_ages: "Edad interpretativa", accents: "Acentos",
  source_languages: "Idiomas de origen", target_languages: "Idiomas de destino",
  sound_skills: "Especialización técnica",
};

export type Field = keyof typeof captions;
export type Attributes = {
  [K in Field]: K extends "voice_tones" | "voice_ages" | "sound_skills" ? string[] : string | null;
};
export type Career = Attributes & { start_year: number | null };
export type DirectoryCareer = Attributes & { experience: Level | null };
export type Filters = Partial<Record<Field | "experience", string>>;

export function fieldsFor(categories: readonly string[]): Field[] {
  const has = (id: string) => categories.includes(id) || categories.includes("all");
  const fields: Field[] = ["availability", "languages"];
  if (has("actor") || has("locutor")) fields.push("voice_sex", "voice_tones", "voice_ages", "accents");
  if (has("traductor") || has("ajustador")) fields.push("source_languages", "target_languages");
  if (has("tecnico")) fields.push("sound_skills");
  return fields;
}

export function careerValues(data: Career, categories: readonly string[]): Career {
  const visible = fieldsFor(categories);
  const text = (value: string | null) => value?.trim() || null;
  return {
    start_year: data.start_year,
    availability: data.availability,
    languages: text(data.languages),
    voice_sex: visible.includes("voice_sex") ? data.voice_sex : null,
    voice_tones: visible.includes("voice_tones") ? data.voice_tones : [],
    voice_ages: visible.includes("voice_ages") ? data.voice_ages : [],
    accents: visible.includes("accents") ? text(data.accents) : null,
    source_languages: visible.includes("source_languages") ? text(data.source_languages) : null,
    target_languages: visible.includes("target_languages") ? text(data.target_languages) : null,
    sound_skills: visible.includes("sound_skills") ? data.sound_skills : [],
  };
}

function normalize(text: string) {
  return text.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function matchesCareer(person: DirectoryCareer, filters: Filters) {
  return (Object.keys(filters) as (keyof Filters)[]).every(key => {
    const wanted = filters[key]?.trim();
    if (!wanted) return true;
    const value = person[key];
    if (Array.isArray(value)) return value.includes(wanted);
    if (!value) return false;
    return key === "experience" || key in choices
      ? value === wanted
      : value.split(",").some(entry => normalize(entry).startsWith(normalize(wanted)));
  });
}
