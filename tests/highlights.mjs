import test from "node:test";
import assert from "node:assert/strict";
import {prepare,validate,reorder,linkOf} from "../src/features/highlights/credits.ts";

const first={slot:1,title:" El Quinto Eco ",credit:" Villano ",work_year:2026,demo_id:null,video_id:"v"};
const second={...first,slot:2,video_id:null,demo_id:"a"};
const third={...first,slot:3,credit:"Traducción",video_id:null,work_year:null};
const check = rows=>validate(rows,[{id:"a"}],[{id:"v"}]);

test("Créditos con vídeo, audio y solo texto",()=>{
  assert.equal(check([first,second,third]),"");
  assert.deepEqual([first,second,third].map(linkOf),["video:v","audio:a",""]);
});
test("Reordenar y quitar mantienen el archivo ligado al trabajo",()=>{
  const rows=[first,second,third];
  assert.deepEqual(prepare(reorder(rows,1,-1).slice(0,2)).map(r=>[r.slot,r.video_id,r.demo_id]),[[1,null,"a"],[2,"v",null]]);
  assert.equal(rows[0],first);
  assert.equal(reorder(rows,0,-1),rows);
  assert.equal(prepare(rows)[0].title,"El Quinto Eco");
});
test("Se puede vaciar la ficha y se rechaza un cuarto destacado",()=>{
  assert.equal(check([]),"");
  assert.ok(check([first,second,third,third]));
});
test("Rechazar adjuntos retirados, desconocidos o dobles",()=>{
  assert.ok(check([{...first,demo_id:"a"}]));
  assert.ok(check([{...first,video_id:"otro"}]));
  assert.ok(validate([second],[],[]));
});
test("Validar caracteres, años y créditos en blanco",()=>{
  assert.equal(check([{...third,title:"🎙".repeat(100)}]),"");
  for (const patch of [{title:"🎙".repeat(101)},{credit:" "},{title:"A\nB"},{work_year:23},{work_year:2026.1}])
    assert.ok(check([{...third,...patch}]));
});
