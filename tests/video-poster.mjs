import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { videoPoster } from "../src/features/video/poster.ts";

for (const [size,expected] of [["360x640","180x320"],["640x360","320x180"],["320x320","320x320"]]) {
  test("Miniatura WebP sin audio · "+size,async () => {
    const source=execFileSync("ffmpeg",["-v","error","-f","lavfi","-i","testsrc2=size="+size+":rate=5",
      "-t","1","-c:v","libx264","-threads","1","-movflags","frag_keyframe+empty_moov","-f","mp4","pipe:1"]);
    const image=Buffer.from(await videoPoster(source,1000),"base64");
    assert.ok(image.length <= 65536);
    const dimensions=execFileSync("ffprobe",["-v","error","-show_entries","stream=width,height",
      "-of","csv=p=0:s=x","pipe:0"],{input:image,encoding:"utf8"});
    assert.equal(dimensions.trim(),expected);
  });
}
test("Miniaturas inválidas no producen una imagen",async () => {
  await assert.rejects(videoPoster(Buffer.from("invalido"),2000));
  await assert.rejects(videoPoster(Buffer.alloc(0),100));
  await assert.rejects(videoPoster(Buffer.from("invalido"),31000));
});
