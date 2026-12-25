import test from "node:test";
import assert from "node:assert/strict";
import { nextStatus, peaks, progressPercent, wavePath } from "../src/features/audio/publication.ts";

test("Publicación voluntaria solo desde privada con perfil visible", () => {
  assert.equal(nextStatus("private", "publish", true), "published");
  assert.equal(nextStatus("private", "publish", false), null);
  assert.equal(nextStatus("private", null, true), null);
});
test("La retirada está disponible incluso al ocultar el perfil", () => {
  for (const visible of [true, false]) assert.equal(nextStatus("published", "withdraw", visible), "private");
});
test("Rechazar operaciones repetidas, desconocidas o en curso", () => {
  for (const status of ["pending", "deleting", "published"]) {
    assert.equal(nextStatus(status, "publish", true), null);
  }
  assert.equal(nextStatus("private", "withdraw", true), null);
  assert.equal(nextStatus("private", "force", true), null);
});
test("La onda representa la amplitud del audio y conserva el silencio", () => {
  assert.deepEqual(peaks(Float32Array.of(0, 0, -1, 0, 0.25, 0), 3), [0, 100, 50]);
  assert.deepEqual(peaks(new Float32Array(2), 2), [0, 0]);
});

test("El avance es continuo entre barras y respeta los extremos", () => {
  assert.equal(progressPercent(0.05, 10), 0.5);
  assert.equal(progressPercent(5, 10), 50);
  assert.equal(progressPercent(11, 10), 100);
  assert.equal(progressPercent(-1, 10), 0);
  assert.equal(progressPercent(1, NaN), 0);
});

test("Al cambiar de ancho se conserva un pico entre dos silencios", () => {
  const signal = new Float32Array(4000);
  signal[2087] = -1;
  for (const width of [160, 920]) {
    const bars = wavePath(signal, width).split("M").slice(1);
    assert.equal(bars.length, width / 4);
    assert.equal(bars.filter(bar => !bar.endsWith("v0.50")).length, 1);
    assert.ok(bars[Math.floor(2087 / signal.length * bars.length)].endsWith("v24.00"));
  }
});
