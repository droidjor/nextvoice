import { execFile } from "node:child_process";
import { mkdtemp,readFile,rm,writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const execute=promisify(execFile);

// 48 kHz, dos canales de 16 bits. Salida en fichero para conservar la duración exacta.
export async function makeMp3(pcm:Uint8Array) {
  if (pcm.length<19200 || pcm.length>5760000 || pcm.length%192!==0)
    throw new Error("Tamaño de fragmento incorrecto");
  const dir=await mkdtemp(join(tmpdir(),"nv-studios-"));
  try {
    const input=join(dir,"in.pcm"),output=join(dir,"out.mp3");
    await writeFile(input,pcm,{mode:0o600});
    await execute("ffmpeg",["-nostdin","-v","error","-xerror","-protocol_whitelist","file",
      "-f","s16le","-ar","48000","-ac","2","-i",input,"-map_metadata","-1",
      "-id3v2_version","0","-write_id3v1","0","-c:a","libmp3lame","-b:a","192k",
      "-threads","1","-f","mp3",output],{timeout:12000,killSignal:"SIGKILL",maxBuffer:65536,
      env:{NODE_ENV:process.env.NODE_ENV,PATH:"/usr/bin:/bin",LC_ALL:"C"}});
    return new Uint8Array(await readFile(output));
  } finally { await rm(dir,{recursive:true,force:true}); }
}
