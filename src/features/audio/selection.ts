import type { PublicDemo } from "./publication";

export type Voice = { id: string; full_name: string | null; username: string | null; avatar_url: string | null };
export type Recording = PublicDemo & { profile_id: string; status: string };
export type Picked = { id: string; available: { demo: PublicDemo; voice: Voice } | null };

// El orden procede de los marcadores. Las filas ocultas nunca llevan título ni identidad.
export function resolveSelection(ids: string[], recordings: Recording[], voices: Voice[]): Picked[] {
  const people = new Map(voices.map(voice => [voice.id, voice]));
  const published = new Map(recordings.filter(row => row.status === "published").map(row => [row.id, row]));
  return ids.map(id => {
    const row = published.get(id);
    const voice = row && people.get(row.profile_id);
    if (!row || !voice) return { id, available: null };
    const { title, category, duration_ms } = row;
    return { id, available: { voice, demo: { id, title, category, duration_ms } } };
  });
}

function normalize(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

export function matchSelection(item: Picked, query: string, category: string, label: string) {
  const needle = normalize(query);
  if (!item.available) return !category && !needle;
  const { voice, demo } = item.available;
  if (category && demo.category !== category) return false;
  return normalize([voice.full_name, voice.username, demo.title, label].join(" ")).includes(needle);
}
