import test from "node:test";
import assert from "node:assert/strict";
import { resolveSelection, matchSelection } from "../src/features/audio/selection.ts";

const person = { id:"p", full_name:"Voz Prueba", username:"nv06voz", avatar_url:null };
const voice = { id:"doc", profile_id:"p", status:"published", category:"narration", title:"Documental", duration_ms:13000 };
const villain = { ...voice, id:"vil", title:"Villano", category:"dubbing" };

test("Una selección vacía no muestra las demos del directorio", () => {
  assert.deepEqual(resolveSelection([], [voice], [person]), []);
});
test("Se respeta el orden de guardado y se conserva la demo exacta", () => {
  const list = resolveSelection(["doc","vil"], [villain, voice], [person]);
  assert.deepEqual(list.map(i => i.available.demo.title), ["Documental","Villano"]);
  assert.equal(list[0].available.voice.username, "nv06voz");
});
test("Las tomas retiradas, ausentes o de perfil oculto no conservan datos de presentación", () => {
  for (const [rows, people] of [[[voice], []], [[], [person]], [[{...voice, status:"private"}], [person]]]) {
    const list = resolveSelection(["doc"], rows, people);
    assert.deepEqual(list, [{id:"doc", available:null}]);
    assert.equal(matchSelection(list[0],"documental","",""),false);
    assert.equal(matchSelection(list[0],"","",""),true);
  }
});
test("Búsqueda combinada por nombre, usuario, título y categoría sin tildes", () => {
  const [item] = resolveSelection(["doc"], [voice], [person]);
  for (const query of ["voz prueba","NV06","docu","  narracion "]) {
    assert.equal(matchSelection(item,query,"narration","Narración"),true);
  }
  assert.equal(matchSelection(item,"docu","games","Narración"),false);
});
