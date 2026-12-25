import test from "node:test";
import assert from "node:assert/strict";
import { validDemoId, changeBookmark, bookmarkNotice } from "../src/features/audio/bookmarkState.ts";

test("Un marcador identifica una toma mediante UUID", () => {
  const valid = "10000000-1000-4000-8000-100000000001";
  assert.equal(validDemoId(valid), true);
  for (const id of [null, "", "Villano", valid + "/audio", valid + "," + valid]) {
    assert.equal(validDemoId(id), false);
  }
});

test("Repetir guardar y quitar no altera las otras demos", () => {
  const before = new Set(["documental"]);
  const both = changeBookmark(changeBookmark(before, "villano", true), "villano", true);
  assert.deepEqual([...before], ["documental"]);
  assert.deepEqual([...both], ["documental", "villano"]);
  const after = changeBookmark(changeBookmark(both, "villano", false), "villano", false);
  assert.deepEqual(after, before);
});

test("La selección permanece vinculada al id aunque cambie la principal o el título", () => {
  const demos = [{id:"1", title:"Villano"}, {id:"2", title:"Documental"}];
  const selection = changeBookmark(new Set(), demos[0].id, true);
  demos.reverse();
  demos[1].title = "Villano de cuento";
  assert.equal(selection.has(demos[0].id), false);
  assert.equal(selection.has(demos[1].id), true);
});

test("Distingue sesión, retirada de demo y errores de comunicación", () => {
  assert.match(bookmarkNotice(403), /sesión/);
  assert.match(bookmarkNotice(409), /disponible/);
  assert.match(bookmarkNotice(503), /confirmar/);
});
