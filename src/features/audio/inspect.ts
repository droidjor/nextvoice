import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const execute = promisify(execFile);
const options = {
  encoding: "buffer" as const, timeout: 10000, maxBuffer: 600000,
  env: { NODE_ENV: process.env.NODE_ENV, PATH: "/usr/bin:/bin", LC_ALL: "C" },
};

// Procesar un archivo local permite descontar el relleno de MP3 con datos de duración.
export async function inspectMp3(bytes: Uint8Array, maxSeconds: number) {
  const dir = await mkdtemp(join(tmpdir(), "nv-"));
  try {
    const path = join(dir, "demo.mp3");
    await writeFile(path, bytes, { mode: 0o600 });
    const input = ["-v", "error", "-protocol_whitelist", "file", "-f", "mp3"];
    const { stdout } = await execute("ffprobe", [
      ...input, "-select_streams", "a:0", "-show_entries", "stream=codec_name",
      "-of", "csv=p=0", path,
    ], options);
    if (stdout.toString().trim() !== "mp3") return 0;
    // Contar muestras decodificadas, sin fiarse del título, extensión ni duración declarada.
    const decoded = await execute("ffmpeg", [
      "-nostdin", "-xerror", ...input, "-threads", "1", "-i", path, "-map", "0:a:0",
      "-t", String(maxSeconds + 1), "-ac", "1", "-ar", "8000", "-f", "s16le", "pipe:1",
    ], options);
    return Math.ceil(decoded.stdout.length / 16);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") throw error;
    return 0;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// Extraer únicamente la pista de audio. El original en Storage permanece intacto.
export async function listeningCopy(bytes: Uint8Array) {
  const dir = await mkdtemp(join(tmpdir(), "nv-listen-"));
  try {
    const path = join(dir, "source.mp3");
    await writeFile(path, bytes, { mode: 0o600 });
    const { stdout } = await execute("ffmpeg", [
      "-nostdin", "-v", "error", "-xerror", "-protocol_whitelist", "file",
      "-f", "mp3", "-i", path, "-map", "0:a:0", "-map_metadata", "-1",
      "-map_chapters", "-1", "-c:a", "copy", "-id3v2_version", "0",
      "-write_id3v1", "0", "-f", "mp3", "pipe:1",
    ], { ...options, maxBuffer: 4 * 1024 * 1024 });
    if (!stdout.length) throw new Error("Audio vacío");
    return new Uint8Array(stdout);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
