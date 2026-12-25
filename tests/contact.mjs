import test from "node:test";
import assert from "node:assert/strict";
import { previewContact, preferences } from "../src/features/messages/contact.ts";

for (const [mode, expected] of [
  ["standard", ["Directo","Solicitud"]],
  ["request", ["Solicitud","Solicitud"]],
  ["professionals", ["Directo","Cerrado"]],
]) {
  test("Vista previa para " + mode, () => {
    assert.deepEqual(["professional","fan"].map(s => previewContact(true,true,mode,s)), expected);
  });
}
test("Desactivar mensajes u ocultar el perfil prevalece en todos los modos", () => {
  for (const { id } of preferences) for (const sender of ["professional","fan"]) {
    assert.equal(previewContact(false,true,id,sender),"Cerrado");
    assert.equal(previewContact(true,false,id,sender),"Cerrado");
  }
});
