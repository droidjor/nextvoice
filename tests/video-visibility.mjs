import test from "node:test";
import assert from "node:assert/strict";
import { visibilityChange,clipTabs } from "../src/features/video/visibility.ts";

test("Publicación explícita de un vídeo privado con ficha visible",()=>{
  assert.equal(visibilityChange("private","publish",true),"published");
  assert.equal(visibilityChange("private","publish",false),null);
});
test("Retirar sigue disponible al ocultar el perfil",()=>{
  assert.equal(visibilityChange("published","withdraw",false),"private");
  assert.equal(visibilityChange("published","withdraw",true),"private");
});
test("Bloquea órdenes inválidas, reservas, borrados y dobles pulsaciones",()=>{
  for (const status of ["pending","deleting","unknown"]) {
    for (const action of ["publish","withdraw"]) assert.equal(visibilityChange(status,action,true),null);
  }
  assert.equal(visibilityChange("published","publish",true),null);
  assert.equal(visibilityChange("private","withdraw",true),null);
  assert.equal(visibilityChange("private","unknown",true),null);
});
test("El visitante solo ve pestañas con contenido",()=>{
  assert.deepEqual(clipTabs(0,0),["Perfil","Ficha"]);
  assert.deepEqual(clipTabs(0,2),["Perfil","Vídeos","Ficha"]);
  assert.deepEqual(clipTabs(1,2),["Perfil","Demos","Vídeos","Ficha"]);
});
