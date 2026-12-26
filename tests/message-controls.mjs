import test from "node:test";
import assert from "node:assert/strict";
import { choices, parseControls } from "../src/features/messages/controls.ts";

const blocked = { id:"00000000-0000-4000-8000-000000000001",alias:"@fan",kind:"blocked" };
const declined = { ...blocked,id:"00000000-0000-4000-8000-000000000002",kind:"declined" };
const parse = (...items) => parseControls({status:"ok", items});

test("Distinguir una lista vacía de una sesión sin acceso", () => {
  assert.deepEqual(parse(),[]);
  assert.equal(parseControls({status:"unavailable",items:[]}),null);
  assert.equal(parseControls(null),null);
});
test("Solo conservar alias, identificador del hilo y categoría", () => {
  assert.deepEqual(parse({...blocked,body:"privado"},declined),[blocked,declined]);
});
test("Rechazar identificadores duplicados y estados inesperados", () => {
  assert.equal(parse(blocked,blocked),null);
  assert.equal(parse({...blocked,kind:"active"}),null);
  assert.equal(parse({...blocked,id:"otro"}),null);
  assert.equal(parse({...blocked,alias:" "}),null);
});
test("Recuperar una solicitud no equivale a aceptarla", () => {
  assert.equal(choices.declined.action,"restore");
  assert.equal(choices.blocked.action,"unblock");
});
