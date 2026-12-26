import test from "node:test";
import assert from "node:assert/strict";
import { replyKey } from "../src/features/messages/enterKey.ts";
import { draftInfo } from "../src/features/messages/firstContact.ts";

const enter = { key: "Enter", keyCode: 13 };

test("Enter envía en escritorio y conserva el comportamiento táctil", () => {
  assert.equal(replyKey(enter, true, true), "send");
  assert.equal(replyKey(enter, false, true), "native");
  assert.equal(replyKey({ key: "a" }, true, true), "native");
});
test("Mayús + Enter conserva el salto de línea y se respetan otros atajos", () => {
  for (const key of ["shiftKey","metaKey","ctrlKey","altKey","defaultPrevented"]) {
    assert.equal(replyKey({...enter, [key]: true}, true, true), "native");
  }
  assert.equal(draftInfo("direct","uno\ndos").body, "uno\ndos");
});
test("Confirmar composición de texto no envía el mensaje", () => {
  assert.equal(replyKey({...enter,isComposing:true},true,true), "native");
  assert.equal(replyKey({...enter,keyCode:229},true,true), "native");
});
test("No enviar por repetición, durante el envío o con texto inválido", () => {
  assert.equal(replyKey({...enter, repeat:true},true,true), "ignore");
  assert.equal(replyKey(enter,true,false), "ignore");
  for (const body of ["  ", "x".repeat(2001)]) {
    assert.equal(replyKey(enter,true,draftInfo("direct",body).valid), "ignore");
  }
});
