export const categories = [
  ["other", "Otra"], ["dubbing", "Doblaje"], ["advertising", "Publicidad"],
  ["narration", "Narración"], ["audiobook", "Audiolibro"], ["games", "Videojuegos"],
  ["animation", "Animación"], ["voiceover", "Locución"],
] as const;

export function categoryName(code: string) {
  return categories.find(([key]) => key === code)?.[1] ?? "Otra";
}

export function demoDetails(raw: string | null, category: string | null) {
  if (!raw || !category || !categories.some(([code]) => code === category)) return null;
  try {
    const title = decodeURIComponent(raw).trim();
    if (!title || title.length > 100 || /[\r\n]/.test(title) || title.includes(String.fromCharCode(0))) return null;
    return { title, category };
  } catch { return null; }
}

type Entry = { id: string; slot: number; status: string; display_order: number };

export function publishedOrder<T extends Entry>(rows: readonly T[]) {
  return rows.filter(row => row.status === "published")
    .sort((a, b) => a.display_order - b.display_order || a.slot - b.slot);
}

export function moveDemo(ids: readonly string[], id: string, action: string) {
  const index = ids.indexOf(id);
  const target = action === "first" ? 0 : action === "up" ? index - 1 : action === "down" ? index + 1 : -1;
  if (index < 0 || target < 0 || target >= ids.length || target === index) return null;
  const next = [...ids];
  next.splice(index, 1);
  next.splice(target, 0, id);
  return next;
}
