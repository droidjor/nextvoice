import test from "node:test";
import assert from "node:assert/strict";
import {submission,signatureLabel,canWithdraw} from "../src/features/community/submission.ts";

test("Envío anónimo sin nombre, ni siquiera en la vista previa",()=>{
  assert.deepEqual(submission("anonymous","yes","fan",null),{signature:"anonymous",alias_snapshot:null});
  assert.equal(signatureLabel("anonymous","fan"),"Participación anónima");
  assert.equal(submission("anonymous","yes","fan","fan"),null);
});
test("Firma con el alias exacto revisado por la persona",()=>{
  const alias="intérprete";
  assert.deepEqual(submission("username","yes",alias,encodeURIComponent(alias)),{signature:"username",alias_snapshot:alias});
  assert.equal(signatureLabel("username",alias),"@intérprete");
  assert.equal(submission("username","yes","nuevo","anterior"),null);
  assert.equal(submission("username","yes",null,null),null);
});
test("Nunca publicar sin elección y confirmación de derechos",()=>{
  for(const mode of [null,"","invalid"]) assert.equal(submission(mode,"yes","fan",null),null);
  for(const confirm of [null,"","no"]) assert.equal(submission("anonymous",confirm,"fan",null),null);
});
test("Retirar solo la solicitud exacta en estados conocidos",()=>{
  const current={state:"pending",id:"segunda"};
  assert.ok(canWithdraw(current,"segunda"));
  assert.ok(!canWithdraw(current,"primera"));
  assert.ok(!canWithdraw(null,null));
  assert.ok(!canWithdraw({...current,state:"other"},"segunda"));
});
