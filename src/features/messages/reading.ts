export type Summary = { counts: Record<string, number>; requests: number };

export function parseSummary(value: unknown): Summary | null {
  if (!value || typeof value !== "object" || !("status" in value) || value.status !== "ok"
    || !("requests" in value) || typeof value.requests !== "number" || !Number.isSafeInteger(value.requests)
    || value.requests < 0 || !("counts" in value) || !value.counts
    || typeof value.counts !== "object" || Array.isArray(value.counts)) return null;
  const counts: Record<string, number> = {};
  for (const [id, n] of Object.entries(value.counts)) {
    if (!/^[a-f0-9-]{36}$/i.test(id) || !Number.isSafeInteger(n) || n < 1 || n > 100) return null;
    counts[id] = n;
  }
  return { counts, requests: value.requests };
}

export function badgeText(n: number) {
  return n > 99 ? "99+" : n > 0 ? String(n) : "";
}

type Rect = Pick<DOMRect, "top" | "bottom" | "height">;

export function isShown(rect: Rect, top: number, bottom: number) {
  const available = bottom - top;
  if (available < 1 || rect.height < 1) return false;
  const visible = Math.min(bottom, rect.bottom) - Math.max(top, rect.top);
  return visible >= .6 * Math.min(rect.height, available);
}

export function readyToRead(hidden: boolean, active: boolean, seen: Set<string>,
  rows: {id: string; mine: boolean; visible: boolean}[]) {
  if (hidden || !active) return [];
  return rows.filter(r => !r.mine && r.visible && !seen.has(r.id)).map(r => r.id).slice(0,100);
}

type ReadingLine = { id: string; mine: boolean; unread?: boolean };

export function firstPending(lines: ReadingLine[]) {
  return lines.find(line => !line.mine && line.unread === true)?.id ?? null;
}

// Conservar el punto de entrada aunque se confirme la lectura en segundo plano.
export function readingStart(lines: ReadingLine[], previous: string | null) {
  return previous && lines.some(row => row.id === previous && !row.mine)
    ? previous : firstPending(lines);
}
