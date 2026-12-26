import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {collection,summary,validChoice,nextChoice} from "../src/features/community/reactions.ts";

const row={selected:"estelar",sublime:0,encanta:1,estelar:2,florece:0,"de-piedra":0};
test("Legado · cinco reacciones con icono y nombre",()=>{
  assert.equal(new Set(collection.map(([key])=>key)).size,5);
  for(const [key,label] of collection) {
    assert.ok(validChoice(key) && label);
    assert.match(readFileSync(new URL("../public/reacciones/"+key+".svg",import.meta.url),"utf8"),/^<svg/);
  }
  for(const value of [null,"none","constructor","",1,"__proto__"]) assert.ok(!validChoice(value));
});
test("Legado · elegir, cambiar y retirar",()=>{
  assert.equal(nextChoice(null,"sublime"),"sublime");
  assert.equal(nextChoice("sublime","florece"),"florece");
  assert.equal(nextChoice("florece","florece"),"none");
});
test("Legado · entregar solo recuentos y elección propia",()=>{
  assert.deepEqual(summary({...row,viewer_id:"privado",revision:"privada"}),
    {selected:"estelar",counts:{sublime:0,encanta:1,estelar:2,florece:0,"de-piedra":0}});
  assert.equal(summary({...row,selected:null}).selected,null);
});
test("Legado · rechazar totales y selecciones incoherentes",()=>{
  for(const n of [undefined,-1,0.5,"1",Number.MAX_SAFE_INTEGER+1]) assert.throws(()=>summary({...row,encanta:n}));
  for(const selected of [undefined,"sublime","other"]) assert.throws(()=>summary({...row,selected}));
});

test("Legado · cambiar de Estelar a ¡De piedra! y retirarla",()=>{
  assert.equal(nextChoice("estelar","de-piedra"),"de-piedra");
  const result=summary({...row,selected:"de-piedra",estelar:1,"de-piedra":1});
  assert.equal(result.counts["de-piedra"],1);
  assert.equal(nextChoice(result.selected,"de-piedra"),"none");
});
