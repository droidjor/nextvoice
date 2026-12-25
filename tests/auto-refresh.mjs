import test from "node:test";
import assert from "node:assert/strict";
import { watchThread, followLatest } from "../src/features/messages/autoRefresh.ts";

function setup(t, read, fail = () => {}) {
  const page = new EventTarget();
  page.hidden = false;
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const stop = watchThread(page, read, fail);
  t.after(stop);
  return {
    stop,
    tick: async ms => { t.mock.timers.tick(ms); await Promise.resolve(); },
    visible: value => {
      page.hidden = !value;
      page.dispatchEvent(new Event("visibilitychange"));
    },
  };
}

test("No solapar lecturas al tardar la red", async t => {
  let calls = 0;
  let finish;
  const { tick } = setup(t, () => new Promise(resolve => { calls++; finish = resolve; }));
  await tick(4000);
  await tick(5000);
  assert.equal(calls, 1);
  finish();
  await Promise.resolve();
  await tick(4000);
  assert.equal(calls, 2);
  finish();
});

test("Al ocultar se cancela, al volver se consulta y al salir se detiene", async t => {
  const signals = [];
  const { tick, visible, stop } = setup(t, async signal => { signals.push(signal); });
  await tick(3999);
  assert.equal(signals.length, 0);
  visible(false);
  await tick(60000);
  assert.equal(signals.length, 0);
  visible(true);
  visible(false);
  assert.equal(signals[0].aborted, true);
  visible(true);
  assert.equal(signals.length, 2);
  stop();
  visible(true);
  await tick(10000);
  assert.equal(signals.length, 2);
});

test("Los errores espacian las consultas y el éxito recupera la frecuencia", async t => {
  let calls = 0, errors = 0;
  const { tick } = setup(t, async () => { if (++calls === 1) throw Error(); }, () => errors++);
  await tick(4000);
  await tick(7999);
  assert.equal(calls, 1);
  assert.equal(errors, 1);
  await tick(1);
  await tick(4000);
  assert.equal(calls, 3);
});

test("Respetar a quien lee mensajes anteriores", () => {
  const box = { scrollHeight: 900, clientHeight: 300, scrollTop: 200 };
  assert.equal(followLatest(box), false);
  assert.equal(followLatest({ ...box, scrollTop: 598 }), true);
});
