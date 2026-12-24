import test from "node:test";
import assert from "node:assert/strict";
import { experience, matchesCareer, fieldsFor, careerValues } from "../src/features/profiles/career.ts";

for (const [start, expected] of [
  [null, null], [2027, null], [2026, "Emergente"], [2022, "Emergente"],
  [2021, "Profesional"], [2007, "Profesional"], [2006, "Consolidado"],
]) {
  test("Inicio " + start + " en 2026", () => assert.equal(experience(start, 2026), expected));
}

test("Filtros combinados y coincidencia de idiomas sin tildes", () => {
  const person = { languages: "Español, inglés", availability: "No disponible", voice_ages: ["Madura", "Adulta"] };
  assert.ok(matchesCareer(person, { languages: "ingles", voice_ages: "Adulta" }));
  assert.ok(!matchesCareer(person, { availability: "Disponible" }));
  assert.ok(!matchesCareer(person, { voice_ages: "Infantil" }));
});

test("Especialidades múltiples y retirada de campos exclusivos", () => {
  const keys = fieldsFor(["tecnico", "ajustador"]);
  assert.ok(keys.includes("sound_skills") && keys.includes("target_languages"));
  assert.ok(!keys.includes("voice_tones"));
  const edited = careerValues({ voice_tones: ["Grave"], source_languages: " Francés " }, ["traductor"]);
  assert.deepEqual(edited.voice_tones, []);
  assert.equal(edited.source_languages, "Francés");
});
