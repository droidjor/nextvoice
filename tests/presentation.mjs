import test from "node:test";
import assert from "node:assert/strict";
import { demoDetails, moveDemo, publishedOrder, categoryName } from "../src/features/audio/presentation.ts";

test("Editar título con acentos y categoría sin tocar el archivo", () => {
  assert.deepEqual(demoDetails(encodeURIComponent("  Narración · Bosque  "), "narration"),
    { title: "Narración · Bosque", category: "narration" });
  assert.equal(categoryName("audiobook"), "Audiolibro");
  assert.equal(categoryName("other"), "Otra");
});

test("Rechaza metadatos inválidos", () => {
  for (const raw of ["", "%20", "%", "a%00b", "a%0Ab", "x".repeat(101)]) {
    assert.equal(demoDetails(raw, "games"), null);
  }
  assert.equal(demoDetails("Voz", "unknown"), null);
});

test("Solo las publicadas pueden abrir la ficha y la siguiente sustituye a la retirada", () => {
  const rows = ["published", "private", "published", "pending", "deleting"].map((status, i) =>
    ({ id: String(i), slot: i + 1, display_order: i === 0 ? 2 : 1, status }));
  assert.deepEqual(publishedOrder(rows).map(row => row.id), ["2", "0"]);
  rows[2].status = "private";
  assert.equal(publishedOrder(rows)[0].id, "0");
  rows[0].status = "private";
  assert.deepEqual(publishedOrder(rows), []);
});

test("Subir, bajar y destacar conservan los identificadores originales", () => {
  const ids = ["a", "b", "c", "d"];
  assert.deepEqual(moveDemo(ids, "c", "first"), ["c", "a", "b", "d"]);
  assert.deepEqual(moveDemo(ids, "b", "up"), ["b", "a", "c", "d"]);
  assert.deepEqual(moveDemo(ids, "b", "down"), ["a", "c", "b", "d"]);
  assert.deepEqual(ids, ["a", "b", "c", "d"]);
});

test("Movimiento fuera de límites, desconocido o ajeno", () => {
  for (const [id, action] of [["a", "up"], ["b", "down"], ["a", "delete"], ["x", "first"]]) {
    assert.equal(moveDemo(["a", "b"], id, action), null);
  }
});
