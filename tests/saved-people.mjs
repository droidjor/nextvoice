import test from "node:test";
import assert from "node:assert/strict";
import { orderedPeople, matchesPerson } from "../src/features/profiles/peopleList.ts";

const person = { id:"pro", full_name:"Voz Prueba", username:"nv06voz", avatar_url:null,
  categories:["tecnico"], languages:"Español", availability:null };
const label = id => id === "tecnico" ? "Técnico de sonido" : id;

test("El perfil se guarda sin depender de una demo", () => {
  assert.deepEqual(orderedPeople(["pro"], [person]), [{id:"pro", person}]);
  assert.deepEqual(orderedPeople([], [person]), []);
});
test("El orden de guardado no depende del orden de llegada ni admite duplicados", () => {
  const people = orderedPeople(["otro","pro","otro"], [person, {...person,id:"otro"}]);
  assert.deepEqual(people.map(row => row.id), ["otro","pro"]);
});
test("Un perfil oculto se puede quitar sin recuperar su identidad", () => {
  assert.deepEqual(orderedPeople(["oculto"], [person]), [{id:"oculto",person:null}]);
  assert.equal(matchesPerson(null,"Voz",label),false);
  assert.equal(matchesPerson(null,"",label),true);
});
test("Búsqueda por nombre, usuario, idioma y especialidad", () => {
  for (const q of ["VOZ","NV06","espanol","tecnico de sonido"]) assert.equal(matchesPerson(person,q,label),true);
  assert.equal(matchesPerson(person,"director",label),false);
});
