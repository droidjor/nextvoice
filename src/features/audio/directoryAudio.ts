import type { PublicDemo } from "./publication";

export const previewColumns = "profile_id,id,title,category,duration_ms,display_order,slot,status";
export type PreviewRow = PublicDemo & {
  profile_id: string; display_order: number; slot: number; status: string;
};

// Cuatro filas como máximo por perfil. Limita la longitud de cada URL de consulta.
export function profileGroups(ids: string[]) {
  const groups: string[][] = [];
  for (let i = 0; i < ids.length; i += 32) groups.push(ids.slice(i, i + 32));
  return groups;
}

export function mainDemos(ids: string[], rows: PreviewRow[]) {
  const allowed = new Set(ids);
  const chosen = new Map<string, PreviewRow>();
  for (const row of rows) {
    if (!allowed.has(row.profile_id) || row.status !== "published" || !(row.display_order > 0)) continue;
    const previous = chosen.get(row.profile_id);
    if (!previous || row.display_order < previous.display_order ||
        (row.display_order === previous.display_order && row.slot < previous.slot)) {
      chosen.set(row.profile_id, row);
    }
  }
  const result = new Map<string, PublicDemo>();
  for (const [profile, { id, title, category, duration_ms }] of chosen) {
    result.set(profile, { id, title, category, duration_ms });
  }
  return result;
}

export function listeningSession() {
  let stop: (() => void) | undefined;
  return (next: () => void) => {
    stop?.();
    stop = next;
    return () => { if (stop === next) stop = undefined; };
  };
}
