import { test } from "node:test";
import assert from "node:assert/strict";
import { nextSlot,videoTitle } from "../src/features/video/library.ts";

test("Cuatro plazas independientes, sin depender del orden",() => {
  assert.equal(nextSlot([]),1);
  assert.equal(nextSlot([{slot:4},{slot:1},{slot:3}]),2);
});
test("Las reservas y los borrados en curso también ocupan plaza",() => {
  assert.equal(nextSlot(["pending","private","private","deleting"].map((status,i)=>({slot:i+1,status}))),null);
});
test("Título en castellano, espacios exteriores y límite Unicode",() => {
  assert.equal(videoTitle(encodeURIComponent("  El Quinto Eco — Villano  ")),"El Quinto Eco — Villano");
  assert.equal(videoTitle(encodeURIComponent("á".repeat(100))),"á".repeat(100));
});
test("No aceptar un título vacío, truncado, demasiado largo o con controles",() => {
  for (const raw of [null,"","%20","%D0","A%00B","a".repeat(101)]) assert.equal(videoTitle(raw),null);
});
