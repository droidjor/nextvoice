import test from "node:test";
import assert from "node:assert/strict";
import { draftInfo, previewOf, notices } from "../src/features/messages/firstContact.ts";

test("Solicitud con 500 caracteres Unicode y mensaje de 2000", () => {
  for (const [mode, n] of [["request", 500], ["direct", 2000]]) {
    assert.equal(draftInfo(mode, "🎙".repeat(n)).valid, true);
    assert.equal(draftInfo(mode, "ñ".repeat(n + 1)).valid, false);
    assert.equal(draftInfo(mode, "  \n ").valid, false);
  }
  assert.equal(draftInfo("pending", "hola").valid, false);
});

test("Solo se puede redactar con identidad y modo reconocidos", () => {
  for (const mode of notices.keys()) assert.equal(previewOf({ mode, alias: "@yo" }), null);
  assert.equal(previewOf({ mode: "request" }), null);
  assert.equal(previewOf(null), null);
  assert.deepEqual(previewOf({ mode: "request", alias: "@yo", private: true }),
    { mode: "request", alias: "@yo" });
});
