export type PublicDemo = { category: string; id: string; title: string; duration_ms: number };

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

export function progressPercent(time: number, duration: number) {
  if (!Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0) return 0;
  return Math.min(100, Math.max(0, time / duration * 100));
}

export function wavePath(samples: Float32Array, width: number) {
  const count = Math.max(1, Math.min(360, Math.round(width / 4)));
  const heights = peaks(samples, count);
  return heights.map((height, i) => {
    const left = heights[i - 1] ?? height;
    const right = heights[i + 1] ?? height;
    // Suaviza los bordes de cada sonido sin rellenar los silencios.
    const half = height ? Math.max(1, (left + 4 * height + right) * 0.03) : 0.25;
    const x = (i + 0.5) * width / count;
    return 'M' + x.toFixed(2) + ' ' + (20 - half).toFixed(2) + 'v' + (2 * half).toFixed(2);
  }).join('');
}
