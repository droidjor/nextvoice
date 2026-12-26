import test from "node:test";
import assert from "node:assert/strict";
import {fits,clock,inspectTake,replaceTake} from "../src/features/community/rehearsal.ts";
import {pauseOthers} from "../src/features/audio/pilot.ts";

test("Ensayo local con MP3 y MP4 en ambos límites",()=>{
  assert.equal(inspectTake("voz.MP3",3145728),"audio");
  assert.equal(inspectTake("escena.mp4",20971520),"video");
  for(const [name,size] of [["voz.mp3",3145729],["v.mp4",20971521],["v.mp4",0],["x.mov",4]])
    assert.equal(inspectTake(name,size),null);
});
test("Rechazar tiempo desconocido o superior a treinta segundos",()=>{
  for(const n of [0,-1,Infinity,NaN,30.001]) assert.equal(fits(n),false);
  assert.ok(fits(30));
  assert.equal(clock(9),"0:09");
});
test("Sustituir y quitar una toma conserva la otra",()=>{
  const base=["a","b"];
  assert.deepEqual(replaceTake(base,1,"c"),["a","c"]);
  assert.deepEqual(replaceTake(base,0,null),[null,"b"]);
  assert.deepEqual(base,["a","b"]);
});
test("El vídeo del reto pausa la toma de voz",()=>{
  const events=[];
  const a={pause:()=>events.push("a")},b={pause:()=>events.push("b")};
  pauseOthers(b,[a,b]);
  assert.deepEqual(events,["a"]);
});
