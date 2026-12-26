import test from "node:test";
import assert from "node:assert/strict";
import { crop,center,accepts,sizes } from "../src/features/identity/crop.ts";
import { encodePicture } from "../src/features/identity/encode.ts";
import { execFileSync } from "node:child_process";

test("Retrato centrado y extremos del recorte horizontal",()=>{
  assert.deepEqual(crop(800,400,"avatar",center),{sx:200,sy:0,sw:400,sh:400,w:320,h:320});
  assert.equal(crop(800,400,"avatar",{...center,x:100}).sx,400);
  assert.equal(crop(800,400,"avatar",{...center,x:0}).sx,0);
});
test("Portada ampliada dentro de una foto vertical",()=>{
  const r=crop(600,1800,"cover",{zoom:200,y:100,x:100});
  assert.equal(r.sh,180);
  assert.equal(r.sy+r.sh,1800);
  assert.equal(r.sx+r.sw,600);
});
test("Límites de selección y de encuadre",()=>{
  for (const type of ["image/webp","image/jpeg","image/png"]) assert.ok(accepts(type,10485760));
  assert.ok(!accepts("image/svg+xml",10));
  assert.ok(!accepts("image/jpeg",10485761));
  assert.throws(()=>crop(9000,9000,"avatar",center));
  assert.throws(()=>crop(500,500,"cover",{...center,zoom:0}));
});
test("Rechazar fotogramas incompletos o de otra dimensión",async()=>{
  await assert.rejects(encodePicture(new Uint8Array(8),"avatar"));
  await assert.rejects(encodePicture(new Uint8Array(320*320*4),"cover"));
});
for (const [kind,[w,h]] of Object.entries(sizes)) {
  test("WebP sin metadatos del original · "+kind,async()=>{
    const pixels=new Uint8Array(w*h*4).fill(255);
    const input=Buffer.from(await encodePicture(pixels,kind),"base64");
    const info=JSON.parse(execFileSync("ffprobe",["-v","error","-show_streams","-of","json","pipe:0"],{input}));
    assert.equal(info.streams.length,1);
    const [frame]=info.streams;
    assert.deepEqual([frame.codec_name,frame.width,frame.height],["webp",w,h]);
    assert.ok(!input.includes("EXIF"));
    assert.ok(!input.includes("XMP "));
  });
}

test("Recuperar una portada VP8 con longitud RIFF desactualizada sin modificar los píxeles",async()=>{
  const {pictureBytes}=await import("../src/features/identity/encode.ts");
  const original=Buffer.from(await encodePicture(new Uint8Array(1200*720*4).fill(180),"cover"),"base64");
  assert.equal(original.readUInt32LE(4)+8,original.length);
  for (const size of [0,0xffffffff,original.length]) {
    const sample=Buffer.from(original);
    sample.writeUInt32LE(size,4);
    const fixed=pictureBytes(sample.toString("base64"),"cover");
    assert.deepEqual(fixed,original);
    execFileSync("ffmpeg",["-v","error","-xerror","-i","pipe:0","-frames:v","1","-f","null","-"],{input:fixed});
    assert.equal(pictureBytes(sample.toString("base64"),"avatar"),null);
    assert.equal(pictureBytes(sample.subarray(0,-2).toString("base64"),"cover"),null);
    sample.writeUInt32LE(0,16);
    assert.equal(pictureBytes(sample.toString("base64"),"cover"),null);
  }
});
