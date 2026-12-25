import test from "node:test";
import assert from "node:assert/strict";
import { canAct, sections } from "../src/features/messages/inboxState.ts";

test("Solo el destinatario gestiona una solicitud", () => {
  for (const action of ["accept", "decline"]) {
    assert.equal(canAct("incoming", action), true);
    assert.equal(canAct("active", action), false);
    assert.equal(canAct("outgoing", action), false);
  }
});
test("Solo se responde en conversaciones activas", () => {
  assert.equal(canAct("active", "reply"), true);
  for (const state of ["incoming", "outgoing", "declined"]) assert.equal(canAct(state, "reply"), false);
  assert.equal(canAct("active", "other"), false);
});
test("Se puede bloquear sin aceptar la solicitud", () => {
  assert.equal(canAct("incoming", "block"), true);
  assert.equal(canAct("declined", "block"), false);
});
test("Separar solicitudes sin alterar orden ni mostrar rechazadas", () => {
  const rows = ["active", "incoming", "active", "declined", "outgoing"].map((state,id) => ({state,id}));
  assert.deepEqual(sections(rows).map(s => s.rows.map(r => r.id)), [[1],[0,2],[4]]);
  assert.deepEqual(sections([]), []);
});
