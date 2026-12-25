import test from "node:test";
import assert from "node:assert/strict";
import { freeSlot, demoLimit } from "../src/features/audio/pilot.ts";

test("Cuatro huecos por profesional, incluido el primero", () => {
  assert.equal(demoLimit, 4);
  assert.equal(freeSlot([]), 1);
  assert.equal(freeSlot([{ slot: 1 }]), 2);
});

test("Reservas y borrados pendientes impiden una quinta subida", () => {
  const full = ["published", "private", "pending", "deleting"].map((status, i) => ({ status, slot: i + 1 }));
  assert.equal(freeSlot(full), null);
  for (const { slot } of full) {
    assert.equal(freeSlot(full.filter(row => row.slot !== slot).reverse()), slot);
  }
  assert.equal(full.length, 4);
});
