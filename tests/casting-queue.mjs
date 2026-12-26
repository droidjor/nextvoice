import test from "node:test";
import assert from "node:assert/strict";
import { castingQueue } from "../src/features/casting/queue.ts";
import { listeningSession } from "../src/features/audio/directoryAudio.ts";

const mp3 = () => new Response("mock", { headers: { "content-type": "audio/mpeg" } });
function setup(load = mp3) {
  const calls = [], views = [], claim = listeningSession();
  const audio = { pause() {}, load() {}, removeAttribute() { this.src = ""; }, async play() {} };
  const queue = castingQueue(audio, ["a","b","c"], claim, v => views.push(v), (path, opts) => {
    assert.equal(path, "/api/escuchar");
    assert.equal(opts.cache, "no-store");
    calls.push(opts.headers["x-nv-demo"]);
    return load(opts);
  });
  return { audio, queue, calls, views, claim };
}

test("Solo pide la siguiente toma cuando acaba la actual y termina sin bucle", async () => {
  const { audio, queue, calls, views } = setup();
  await queue.start();
  assert.deepEqual(calls, ["a"]);
  audio.ended = true;
  for (let i=0; i<3; i++) {
    audio.onended();
    await new Promise(resolve => setImmediate(resolve));
  }
  assert.deepEqual(calls, ["a","b","c"]);
  assert.equal(views.at(-1).index, -1);
  assert.equal(audio.src, "");
});

test("Salta una retirada y se detiene si caduca la sesión", async () => {
  const { queue, calls, views } = setup(opts => new Response(null,
    {status: opts.headers["x-nv-demo"] === "a" ? 404 : 401}));
  await queue.start();
  assert.deepEqual(calls, ["a","b"]);
  assert.match(views.at(-1).message, /sesión/);
});

test("Una tarjeta individual cancela incluso una descarga pendiente", async () => {
  const deferred = Promise.withResolvers();
  const { queue, audio, claim, views } = setup(() => deferred.promise);
  const started = queue.start();
  claim(() => {});
  deferred.resolve(mp3());
  await started;
  assert.equal(views.at(-1), null);
  assert.equal(audio.src, "");
});

test("Permite continuar manualmente y descarta finales antiguos al saltar", async () => {
  const { queue, audio, calls, views } = setup();
  audio.play = async () => { throw new Error("Autoplay"); };
  await queue.start(1);
  assert.equal(views.at(-1).ready, true);
  assert.match(views.at(-1).message, /Pulsa/);
  const old = audio.onended;
  await queue.start(0);
  audio.ended = true;
  old();
  assert.deepEqual(calls, ["b","a"]);
  queue.dispose();
  assert.equal(audio.onended, null);
});
