import test from "node:test";
import assert from "node:assert/strict";
import {reviewable,allowedDecision} from "../src/features/community/review.ts";
import {canWithdraw} from "../src/features/community/submission.ts";

test("Moderación · excluir tomas propias o resueltas",()=>{
  for(const state of ["pending","approved"]){
    assert.ok(reviewable("mod","fan",state));
    assert.ok(!reviewable("fan","fan",state));
  }
  for(const state of ["rejected","hidden","unknown"]) assert.ok(!reviewable("mod","fan",state));
});
test("Moderación · solo aprobar pendientes sin motivo de rechazo",()=>{
  assert.ok(allowedDecision("pending","approved",null));
  assert.ok(!allowedDecision("pending","approved","rights"));
  assert.ok(!allowedDecision("approved","approved",null));
});
test("Moderación · rechazo u ocultación con motivo válido y estado previo correcto",()=>{
  for(const [state,to] of [["pending","rejected"],["approved","hidden"]]){
    assert.ok(allowedDecision(state,to,"rights"));
    for(const bad of ["__proto__","constructor",null,"otro"]) assert.ok(!allowedDecision(state,to,bad));
  }
  assert.ok(!allowedDecision("pending","hidden","content"));
  assert.ok(!allowedDecision("approved","rejected","content"));
});
test("El autor puede recuperar su borrador en cualquier estado de revisión",()=>{
  for(const state of ["pending","approved","rejected","hidden"]) {
    assert.ok(canWithdraw({state,id:"original"},"original"));
    assert.ok(!canWithdraw({state,id:"original"},"anterior"));
  }
});
