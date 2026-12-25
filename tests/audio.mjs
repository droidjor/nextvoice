import test from "node:test";
import assert from "node:assert/strict";
import { audioHint, pauseOthers } from "../src/features/audio/pilot.ts";

test("MP3 en ambos límites del piloto", () => {
  assert.match(audioHint("voz.MP3", 3145728, 30), /Dentro/);
});
test("Avisos de duración y tamaño independientes", () => {
  assert.match(audioHint("voz.mp3", 3145729, 20), /reduce/);
  assert.match(audioHint("voz.mp3", 100, 30.01), /recorta/);
});
test("Selecciones incompletas y otros formatos", () => {
  assert.match(audioHint("voz.mp3", 0, 0), /vacío/);
  assert.match(audioHint("voz.wav", 400, 10), /copia/);
  for (const seconds of [0, NaN, Infinity]) assert.match(audioHint("voz.mp3", 100, seconds), /pendiente/);
});
test("Al reproducir una toma se pausa la otra", () => {
  const calls = [];
  const audio = { pause: () => calls.push("audio") };
  const video = { pause: () => calls.push("video") };
  pauseOthers(audio, [audio, video]);
  pauseOthers(video, [audio, video]);
  assert.deepEqual(calls, ["video", "audio"]);
});
