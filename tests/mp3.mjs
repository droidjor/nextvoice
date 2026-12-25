import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inspectMp3 } from "../src/features/audio/inspect.ts";

function silence(seconds, format) {
  const dir = mkdtempSync(join(tmpdir(), "nv-test-"));
  try {
    const name = join(dir, "test." + format);
    execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
      "-t", String(seconds), name]);
    return readFileSync(name);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
test("MP3 válido decodificado al límite de 30 segundos", async () => {
  assert.equal(await inspectMp3(silence(30, "mp3"), 30), 30000);
});
test("MP3 de 31 segundos supera el piloto", async () => {
  assert.ok(await inspectMp3(silence(31, "mp3"), 30) > 30000);
});
test("WAV renombrado y contenido sin audio rechazados", async () => {
  assert.equal(await inspectMp3(silence(1, "wav"), 30), 0);
  assert.equal(await inspectMp3(Buffer.from("Sin audio"), 30), 0);
});
