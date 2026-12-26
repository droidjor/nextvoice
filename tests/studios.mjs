import test from "node:test";
import assert from "node:assert/strict";
import {playheadPercent,cut,eligible,validRange,parseSeconds,seconds,bytesPerMs} from "../src/features/studios/trim.ts";
import {makeMp3} from "../src/features/studios/mp3.ts";
import {inspectMp3} from "../src/features/audio/inspect.ts";

test("Studios · MP3 original de hasta 30 MiB",()=>{
  assert.ok(eligible("Voz.MP3",31457280));
  assert.ok(!eligible("a.mp3",31457281));
  assert.ok(!eligible("a.wav",44));
  assert.ok(!eligible("a.mp3",0));
});
test("Studios · coma, punto y precisión de milisegundos",()=>{
  for (const n of [0,1,14500,299999,300000]) assert.equal(parseSeconds(seconds(n)),n);
  assert.equal(parseSeconds("5.042"),5042);
  for(const s of ["","2e3","1,2222","-1"]) assert.ok(Number.isNaN(parseSeconds(s)));
});
test("Studios · se puede elegir el último medio minuto",()=>{
  assert.ok(validRange(270000,300000,300000));
  for (const pair of [[0,30001],[-1,900],[0,99],[1000,900],[299990,300090],[NaN,600]])
    assert.ok(!validRange(...pair,300000));
});
test("Studios · conservar los canales y excluir todas las muestras exteriores",()=>{
  const left=new Float32Array(48000).fill(1),right=new Float32Array(48000).fill(-1);
  left.fill(0.5,4800,9600);
  right.fill(-0.25,4800,9600);
  const view=new DataView(cut(left,right,100,200));
  assert.equal(view.byteLength,100*bytesPerMs);
  for(let i=0;i<view.byteLength;i+=4){
    assert.equal(view.getInt16(i,true),16384);
    assert.equal(view.getInt16(i+2,true),-8192);
  }
  assert.equal(left[0],1);
  assert.throws(()=>cut(left,right,0,1001));
});
test("Studios · rechazar PCM truncado y exceso de duración",async()=>{
  for(const n of [0,19201,5760192]) await assert.rejects(makeMp3(new Uint8Array(n)));
});
test("Studios · validar el MP3 con el inspector real de demos",async()=>{
  for(const ms of [100,6013,30000]){
    const bytes=await makeMp3(new Uint8Array(ms*bytesPerMs));
    assert.ok(bytes.length<3145728);
    assert.equal(await inspectMp3(bytes,30),ms);
  }
});

test("Studios · el cursor recorre solo el tramo elegido sobre la onda completa",()=>{
  assert.equal(playheadPercent(1000,7000,10000,-0.01),10);
  assert.equal(playheadPercent(1000,7000,10000,0),10);
  assert.equal(playheadPercent(1000,7000,10000,3),40);
  assert.equal(playheadPercent(1000,7000,10000,6.1),70);
  assert.equal(playheadPercent(270000,300000,300000,30),100);
});
