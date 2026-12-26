import test from "node:test";
import assert from "node:assert/strict";
import { saveArgs, colors, tint } from "../src/features/casting/folders.ts";

const clip = {id:"clip",title:"Villano",professional:false};
test("La carpeta conserva el violeta por defecto y tiene cinco tonos distintos", () => {
  assert.equal(tint("otro"),tint("violet"));
  assert.equal(new Set(colors.map(([key]) => tint(key))).size,5);
});
test("Guardar una toma concreta sin enviar su título ni el nombre de la carpeta existente", () => {
  assert.deepEqual(saveArgs("fan",clip,"A","B","sky"),{
    p_viewer:"fan",p_kind:"demo",p_target:"clip",p_folder:"A",p_name:null,p_color:null,
  });
});
test("Crear y añadir perfil sin depender de una demo", () => {
  assert.deepEqual(saveArgs("fan",{...clip,professional:true,id:"voz"},null,"  Planeta   Tierra ","sage"),{
    p_viewer:"fan",p_kind:"person",p_target:"voz",p_folder:null,p_name:"Planeta Tierra",p_color:"sage",
  });
});
test("Rechazar sesión ausente, nombre vacío y color desconocido", () => {
  assert.equal(saveArgs("",clip,"A","",""),null);
  assert.equal(saveArgs("fan",clip,null,"  ","sky"),null);
  assert.equal(saveArgs("fan",clip,null,"Serie","red"),null);
});
