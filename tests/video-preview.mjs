import test from "node:test";
import assert from "node:assert/strict";
import { clipIssue, fileIssue, previewBytes } from "../src/features/video/preview.ts";

test("Vídeo vertical y horizontal a 720p, incluido el límite", () => {
  assert.equal(clipIssue(720,1280,14), "");
  assert.equal(clipIssue(1280,720,30), "");
  assert.equal(clipIssue(720,720,1), "");
});
test("Rechaza exceso de resolución en ambos ejes y duración inválida", () => {
  for (const args of [[721,1280,14],[1281,720,14],[720,720,30.01],[0,720,1],[720,720,Infinity]]) {
    assert.ok(clipIssue(...args));
  }
});
test("Filtro local de extensión y tamaño", () => {
  assert.equal(fileIssue("Eco.MP4",previewBytes),"");
  assert.ok(fileIssue("Eco.mp4",0));
  assert.ok(fileIssue("Eco.mp4",previewBytes+1));
  assert.ok(fileIssue("Eco.mp4.mov",123));
});
