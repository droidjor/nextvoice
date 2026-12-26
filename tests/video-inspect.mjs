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
