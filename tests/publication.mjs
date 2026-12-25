import test from "node:test";
import assert from "node:assert/strict";
import { nextStatus, peaks } from "../src/features/audio/publication.ts";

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
