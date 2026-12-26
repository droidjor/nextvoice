export const previewBytes = 20 * 1024 * 1024;

export function fileIssue(name: string, size: number) {
  if (!/\.mp4$/i.test(name)) return "Elige un archivo MP4.";
  if (!Number.isSafeInteger(size) || size <= 0) return "El archivo está vacío o no se puede leer.";
  return size > previewBytes ? "Elige un MP4 de hasta 20 MiB." : "";
}

export function clipIssue(width: number, height: number, seconds: number) {
  if (![width, height, seconds].every(n => Number.isFinite(n) && n > 0)) {
    return "No se pudo leer el vídeo.";
  }
  if (seconds > 30) return "El clip supera los 30 segundos del piloto.";
  if (Math.max(width,height) > 1280 || Math.min(width,height) > 720) {
    return "El clip supera los 720p del piloto.";
  }
  return "";
}
