import test from "node:test";
import assert from "node:assert/strict";
import { cleanName, contents, removalWarning, totals } from "../src/features/casting/folders.ts";

test("Nombre legible y límite por caracteres", () => {
  assert.equal(cleanName("  Serie   de animación "),"Serie de animación");
  assert.equal(cleanName(" \n "),"");
  assert.equal(cleanName("🎙".repeat(60)).length,120);
  assert.equal(cleanName("a".repeat(61)),"");
});
const rows=[
  {folder_id:"A",professional_id:"voz"},
  {folder_id:"B",professional_id:"voz"},
  {folder_id:"A",demo_id:"villano"},
  {folder_id:"B",demo_id:"documental"},
];
test("Un perfil compartido entre proyectos con tomas independientes", () => {
  assert.deepEqual([...contents(rows,"A").demos],["villano"]);
  assert.deepEqual([...contents(rows,"B").demos],["documental"]);
  assert.equal(contents(rows,"A").people.size,1);
});
test("Un perfil sin demo y una carpeta vacía", () => {
  const people=contents(rows.slice(0,2),"B");
  assert.equal(totals(people.people.size,people.demos.size),"1 perfil · 0 demos");
  assert.equal(contents(rows,"C").people.size,0);
});
test("Quitar de la selección avisa de las carpetas afectadas", () => {
  assert.equal(removalWarning(0),"");
  assert.match(removalWarning(1),/1 carpeta\./);
  assert.match(removalWarning(2),/2 carpetas/);
});
