export const capacity = 4;

export function nextSlot(rows: readonly {slot:number}[]) {
  const occupied = new Set(rows.map(row => row.slot));
  for (let slot = 1; slot <= capacity; slot++) {
    if (!occupied.has(slot)) return slot;
  }
  return null;
}

export function videoTitle(raw:string|null) {
  try {
    const title = decodeURIComponent(raw ?? "").trim();
    return title && [...title].length <= 100 && !/\p{Cc}/u.test(title) ? title : null;
  } catch { return null; }
}
