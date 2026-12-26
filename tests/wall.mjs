import test from "node:test";
import assert from "node:assert/strict";
import {wallItem,unchanged,validEntry} from "../src/features/community/wallData.ts";

const row={id:"cc73c1a8-de07-4f4d-8688-0dc0bbd19aed",kind:"audio",duration_ms:2300,
  size_bytes:30588,revision:"private",profile_id:"author",alias:null,reported:false};
test("Muro · la lista anónima no entrega datos internos",()=>{
  assert.deepEqual(wallItem({...row,alias_snapshot:"secret",reporter_id:"another"},"viewer"),
    {id:row.id,kind:"audio",duration_ms:2300,alias:null,mine:false,reported:false});
});
test("Muro · firma elegida, toma propia y denuncia previa",()=>{
  assert.equal(wallItem({...row,alias:"mi_alias"},"author").alias,"mi_alias");
  assert.ok(wallItem(row,"author").mine);
  assert.ok(wallItem({...row,reported:true},"viewer").reported);
});
test("Muro · solo identificadores completos",()=>{
  assert.ok(validEntry(row.id));
  for(const id of [null,"",row.id+"x","../borrador",row.id.slice(1)]) assert.ok(!validEntry(id));
});
test("Muro · cancelar si desaparece o cambia durante la descarga",()=>{
  assert.ok(unchanged(row,{...row,reported:true}));
  assert.ok(!unchanged(row,undefined));
  for(const key of ["profile_id","id","revision","size_bytes","kind"]) assert.ok(!unchanged(row,{...row,[key]:"other"}));
});
