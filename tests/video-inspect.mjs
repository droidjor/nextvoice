import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { prepareVideo } from "../src/features/video/inspect.ts";
import { previewBytes } from "../src/features/video/preview.ts";

function clip(size, seconds, codec="libx264") {
  return execFileSync("ffmpeg",["-v","error","-f","lavfi","-i","color=size="+size+":rate=5",
    "-t",String(seconds),"-c:v",codec,"-threads","1","-metadata","title=MarcaQueDebeDesaparecer",
    "-movflags","frag_keyframe+empty_moov","-f","mp4","pipe:1"]);
}

test("Clip privado de 30 segundos, sin exigir audio ni copiar título original",async () => {
  const result = await prepareVideo(clip("90x160",30),previewBytes);
  assert.ok(result);
  assert.equal(result.metadata.duration_ms,30000);
  assert.equal(result.metadata.width,90);
  assert.equal(result.metadata.height,160);
  assert.equal(result.metadata.size_bytes,result.file.length);
  assert.equal(result.file.includes("MarcaQueDebeDesaparecer"),false);
});
test("Rechaza exceso de duración y resolución aunque el navegador las acepte",async () => {
  assert.equal(await prepareVideo(clip("160x90",31),previewBytes),null);
  assert.equal(await prepareVideo(clip("1282x720",1),previewBytes),null);
});
test("Rechaza códec ajeno al piloto, MP4 truncado y contenido renombrado",async () => {
  assert.equal(await prepareVideo(clip("160x90",1,"mpeg4"),previewBytes),null);
  assert.equal(await prepareVideo(clip("160x90",1).subarray(0,40),previewBytes),null);
  assert.equal(await prepareVideo(Buffer.from("archivo de texto"),previewBytes),null);
});

test("Studios · recortar el final de un original largo sin ampliar el límite de biblioteca",async()=>{
  const original=clip("90x160",38);
  const out=await prepareVideo(original,previewBytes,{start:8000,end:38000});
  assert.equal(out?.metadata.duration_ms,30000);
  assert.equal(out.metadata.height,160);
  assert.ok(await prepareVideo(out.file,previewBytes));
  assert.equal(await prepareVideo(original,previewBytes),null);
});
test("Studios · excluir intervalos inválidos y originales de más de tres minutos",async()=>{
  const original=clip("160x90",32);
  for(const [start,end] of [[-1,500],[0,30001],[800,500],[0,99],[31000,32001],[1.5,700]])
    assert.equal(await prepareVideo(original,previewBytes,{start,end}),null);
  assert.equal(await prepareVideo(clip("160x90",181),previewBytes,{start:0,end:6000}),null);
});

test("Studios · ajustar solo el extremo final con desfase de hasta 40 ms",async()=>{
  const original=clip("160x90",14);
  const out=await prepareVideo(original,previewBytes,{start:2000,end:14016,atEnd:true});
  assert.equal(out?.metadata.duration_ms,12000);
  for(const [start,end,atEnd] of [[2000,14016,false],[2000,14041,true],[13910,14016,true]]){
    let issue;
    assert.equal(await prepareVideo(original,previewBytes,{start,end,atEnd,onIssue:v=>{issue=v}}),null);
    assert.equal(issue,"interval");
  }
});
test("Studios · distinguir un original inválido de un problema de intervalo",async()=>{
  let issue;
  assert.equal(await prepareVideo(new Uint8Array(32),previewBytes,
    {start:0,end:2000,onIssue:v=>{issue=v}}),null);
  assert.equal(issue,"source");
});
