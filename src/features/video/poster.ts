import { execFile } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { promisify } from "node:util";

const execute = promisify(execFile);

export async function videoPoster(bytes:Uint8Array, durationMs:number) {
  if (!bytes.length || bytes.length > 20971520 || !Number.isInteger(durationMs) ||
      durationMs < 1 || durationMs > 30000) throw new Error("Clip no válido");
  const dir = await mkdtemp(join(tmpdir(),"nv-cover-"));
  try {
    const path = join(dir,"clip.mp4");
    await writeFile(path,bytes,{mode:0o600});
    const seconds = durationMs < 300 ? 0 : durationMs / 4000;
    for (const offset of new Set([seconds,0])) {
      const {stdout} = await execute("ffmpeg",[
        "-nostdin","-v","error","-protocol_whitelist","file","-f","mov",
        "-enable_drefs","0","-use_absolute_path","0","-threads","1","-max_pixels","1048576",
        "-ss",String(offset),"-i",path,"-map","0:v:0","-frames:v","1","-an","-sn","-map_metadata","-1",
        "-vf","scale=320:320:force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1",
        "-c:v","libwebp","-quality","76","-threads","1","-f","webp","pipe:1",
      ],{encoding:"buffer" as const,timeout:10000,killSignal:"SIGKILL" as const,maxBuffer:131072,
        env:{NODE_ENV:process.env.NODE_ENV,PATH:"/usr/bin:/bin",LC_ALL:"C"}});
      if (stdout.length >= 20 && stdout.length <= 65536 && stdout.toString("ascii",0,4)==="RIFF" &&
        stdout.toString("ascii",8,12)==="WEBP") return stdout.toString("base64");
    }
    throw new Error("Miniatura no disponible");
  } finally { await rm(dir,{recursive:true,force:true}); }
}
