import test from "node:test";
import assert from "node:assert/strict";
import { badgeText, isShown, parseSummary, readyToRead } from "../src/features/messages/reading.ts";
import { watchThread } from "../src/features/messages/autoRefresh.ts";

const id = "77777777-7777-4777-a777-777777777777";
const rows = [
  { id: "own", mine: true, visible: true },
  { id: "above", mine: false, visible: false },
  { id: "new", mine: false, visible: true },
];

test("Una pestaña oculta y una solicitud no marcan lecturas", () => {
  assert.deepEqual(readyToRead(true,true,new Set(),rows), []);
  assert.deepEqual(readyToRead(false,false,new Set(),rows), []);
});
test("Solo se envían los identificadores ajenos visibles y no confirmados", () => {
  assert.deepEqual(readyToRead(false,true,new Set(),rows), ["new"]);
  assert.deepEqual(readyToRead(false,true,new Set(["new"]),rows), []);
});
test("No contar fragmentos mínimos ni ignorar un mensaje alto", () => {
  assert.equal(isShown({top:10,bottom:110,height:100},100,500), false);
  assert.equal(isShown({top:10,bottom:910,height:900},100,500), true);
  assert.equal(isShown({top:440,bottom:540,height:100},100,500), true);
});
test("Solicitudes separadas y cifra acotada para móvil", () => {
  const values = {requests: 2, counts: {[id]: 3}};
  assert.deepEqual(parseSummary({status:"ok", ...values}),values);
  assert.deepEqual([0,1,99,100].map(badgeText),["","1","99","99+"]);
});
test("Descartar respuestas inválidas o no autorizadas", () => {
  for (const n of [-1,0,101,"3",1.25]) {
    assert.equal(parseSummary({status:"ok",requests:0,counts:{[id]:n}}),null);
  }
  assert.equal(parseSummary({status:"unavailable"}),null);
});
test("Contador inmediato, pausa al ocultar y consulta al regresar", async t => {
  t.mock.timers.enable({apis:["setTimeout"]});
  const page = new EventTarget();
  page.hidden = false;
  let calls = 0;
  const stop = watchThread(page, async () => { calls++; }, () => {}, 12000,true);
  t.after(stop);
  await Promise.resolve();
  t.mock.timers.tick(11999);
  assert.equal(calls,1);
  t.mock.timers.tick(1);
  await Promise.resolve();
  assert.equal(calls,2);
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  t.mock.timers.tick(90000);
  assert.equal(calls,2);
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  assert.equal(calls,3);
});
