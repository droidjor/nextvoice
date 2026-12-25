// Orientación local. La validación del servidor será independiente.
export const pilot = { maxBytes: 3 * 1024 * 1024, seconds: 30 };

export function audioHint(name: string, bytes: number, seconds: number) {
  if (!bytes) return "El archivo está vacío.";
  if (!/\.mp3$/i.test(name)) return "Para el piloto, prepara una copia en MP3.";
  if (bytes > pilot.maxBytes) return "Para el piloto, reduce el MP3 a 3 MiB o menos.";
  if (!Number.isFinite(seconds) || seconds <= 0) return "Duración pendiente de comprobar.";
  if (seconds > pilot.seconds) return "Para el piloto, recorta la toma a 30 segundos o menos.";
  return "Dentro de los límites de prueba por extensión, tamaño y duración.";
}

export function pauseOthers<T extends { pause(): void }>(active: T, players: Iterable<T>) {
  for (const player of players) if (player !== active) player.pause();
}

export const demoLimit = 4;

// Las reservas en curso y las eliminaciones incompletas también ocupan plaza.
export function freeSlot(rows: readonly { slot: number }[]) {
  for (let slot = 1; slot <= demoLimit; slot++) {
    if (!rows.some(row => row.slot === slot)) return slot;
  }
  return null;
}
