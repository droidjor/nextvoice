import test from "node:test";
import assert from "node:assert/strict";
import { firstPending, readingStart } from "../src/features/messages/reading.ts";

const mine = { id:"a", mine:true, unread:true };
const first = { id:"b", mine:false, unread:true };
const read = { id:"c", mine:false, unread:false };
const last = { id:"d", mine:false, unread:true };

test("El envío propio nunca inicia el tramo nuevo", () => {
  assert.equal(firstPending([mine, read]), null);
  assert.equal(firstPending([{id:"old",mine:false}]), null);
});
test("Elegir el primero aunque haya mensajes leídos y respuestas intercaladas", () => {
  assert.equal(firstPending([read,first,mine,last]), "b");
});
test("Conservar la línea durante la visita y recalcular al volver", () => {
  const after = [{...first, unread:false},read,last];
  assert.equal(readingStart(after,"b"), "b");
  assert.equal(readingStart(after,null), "d");
  assert.equal(readingStart([read],null), null);
});
test("Reubicar el separador cuando el límite de historial desplaza el inicio", () => {
  assert.equal(readingStart([mine,last],"b"),"d");
  assert.equal(readingStart([],"b"),null);
});
