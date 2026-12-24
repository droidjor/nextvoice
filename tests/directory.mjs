import test from "node:test";
import assert from "node:assert/strict";
import { directoryColumns, profilePath } from "../src/features/profiles/directory.ts";

test("Ruta por nombre de usuario, incluidos nombres generados en el alta", () => {
  assert.equal(profilePath("nv06voz"), "/profesionales/nv06voz");
  assert.equal(profilePath("user_12345678-abc"), "/profesionales/user_12345678-abc");
});
test("No generar enlaces vacíos o con separadores de URL", () => {
  for (const name of [null, "", "..", "a/b", "a?b", "abc#1", "a".repeat(41)]) {
    assert.equal(profilePath(name), null);
  }
});
test("La consulta del directorio no solicita columnas privadas", () => {
  const keys = directoryColumns.split(", ");
  for (const key of ["start_year", "email", "show_location", "allow_messages", "profile_visibility"]) {
    assert.ok(!keys.includes(key));
  }
  assert.ok(keys.includes("experience"));
});
