import test from "node:test";
import assert from "node:assert/strict";
import { listeningSession, mainDemos, previewColumns, profileGroups } from "../src/features/audio/directoryAudio.ts";

const clip = { profile_id:"voz", id:"1", title:"Villano", category:"dubbing", duration_ms:10000,
  status:"published", display_order:1, slot:1 };
const other = { ...clip, id:"3", title:"Documental", category:"narration", display_order:2, slot:3 };

test("El directorio sigue el orden de la cabecera incluso con filas desordenadas", () => {
  const rows = [other, clip];
  assert.equal(mainDemos(["voz"], rows).get("voz").title, "Villano");
  assert.equal(mainDemos(["voz"], [other, { ...clip, display_order:3 }]).get("voz").title, "Documental");
  assert.equal(mainDemos(["voz"], [other, { ...clip, display_order:2 }]).get("voz").title, "Villano");
});

test("Sin privadas, perfiles ajenos al resultado, reservas ni huecos en la tarjeta", () => {
  for (const status of ["private", "pending", "deleting"]) {
    assert.equal(mainDemos(["voz"], [{ ...clip, status }]).size, 0);
  }
  assert.equal(mainDemos(["otro"], [clip]).size, 0);
  assert.equal(mainDemos(["voz"], [{ ...clip, display_order:0 }]).size, 0);
  assert.deepEqual(Object.keys(mainDemos(["voz"], [clip]).get("voz")).sort(), ["category","duration_ms","id","title"]);
  assert.doesNotMatch(previewColumns, /path|url|email|location/);
});

test("Se agrupan identificadores sin saltar perfiles", () => {
  const ids = Array.from({length:65}, (_, i) => String(i));
  assert.deepEqual(profileGroups(ids).map(group => group.length), [32,32,1]);
  assert.deepEqual(profileGroups(ids).flat(), ids);
  assert.deepEqual(profileGroups([]), []);
});

test("Cambiar de tarjeta corta la anterior aunque aún esté cargando", () => {
  const claim = listeningSession();
  const stopped = [];
  const releaseA = claim(() => stopped.push("A"));
  claim(() => stopped.push("B"));
  releaseA();
  const releaseC = claim(() => stopped.push("C"));
  releaseC();
  claim(() => stopped.push("D"));
  assert.deepEqual(stopped, ["A","B"]);
});
