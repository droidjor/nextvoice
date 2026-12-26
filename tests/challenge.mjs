import test from "node:test";
import assert from "node:assert/strict";
import {currentLine} from "../src/features/community/challenge.ts";

test("El Quinto Eco · entrada tras los pitidos y salida al cartel",()=>{
  for(const time of [NaN,-1,0,2.04,11.65,12,14]) assert.equal(currentLine(time),-1);
  assert.equal(currentLine(2.05),0);
});
test("El Quinto Eco · avanzar y retroceder entre frases",()=>{
  assert.equal(currentLine(5.96),1);
  assert.equal(currentLine(8.65),2);
  assert.equal(currentLine(3),0);
});
