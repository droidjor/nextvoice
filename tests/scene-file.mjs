import test from "node:test";
import assert from "node:assert/strict";
import {sceneRange} from "../src/features/community/sceneFile.ts";

test("Escena · descarga completa y primer fotograma solicitado por el navegador",()=>{
  assert.deepEqual(sceneRange(null,100),{start:0,end:99});
  assert.deepEqual(sceneRange("bytes=0-1",100),{start:0,end:1});
});
test("Escena · avanzar, retroceder y ajustar el último byte",()=>{
  assert.deepEqual(sceneRange("bytes=70-",100),{start:70,end:99});
  assert.deepEqual(sceneRange("bytes=10-20",100),{start:10,end:20});
  assert.deepEqual(sceneRange("bytes=-12",100),{start:88,end:99});
  assert.deepEqual(sceneRange("bytes=85-160",100),{start:85,end:99});
});
test("Escena · rechazar intervalos fuera del archivo o mal formados",()=>{
  for(const header of ["bytes=-","bytes=-0","bytes=100-","bytes=8-5","bytes=0-2,5-9","bytes=1e2-","abc"])
    assert.equal(sceneRange(header,100),null);
});
