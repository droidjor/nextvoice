export type PublicDemo = { id: string; title: string; duration_ms: number };

export function nextStatus(status: string, action: string | null, visible: boolean) {
  if (status === "private" && action === "publish" && visible) return "published";
  if (status === "published" && action === "withdraw") return "private";
  return null;
}

export function peaks(samples: Float32Array, count = 80) {
  const values = Array.from({ length: count }, (_, i) => {
    const end = Math.floor((i + 1) * samples.length / count);
    let peak = 0;
    for (let j = Math.floor(i * samples.length / count); j < end; j++) {
      peak = Math.max(peak, Math.abs(samples[j]));
    }
    return peak;
  });
  const max = Math.max(...values, 0.0001);
  return values.map(value => Math.round(100 * Math.sqrt(value / max)));
}
