import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { promisify } from "node:util";

const execute = promisify(execFile);

// En una salida sin capacidad de búsqueda, el tamaño RIFF puede quedar
// desactualizado. Solo se reconstruye para un único fotograma VP8 completo.
export function pictureBytes(value:string,kind:"avatar"|"cover") {
  const avatar = kind==="avatar";
  const bytes = Buffer.from(value,"base64");
  if (bytes.length<20 || bytes.length>(avatar ? 65536 : 524288) ||
      bytes.readUInt32BE(0)!==0x52494646 || bytes.readUInt32BE(8)!==0x57454250) return null;
  if (bytes.readUInt32LE(4)+8===bytes.length) return bytes;
  if (bytes.length<30 || bytes.readUInt32BE(12)!==0x56503820) return null;
  const length = bytes.readUInt32LE(16);
  if (length<10 || length+(length%2)+20!==bytes.length ||
      (bytes[20]&1)!==0 || bytes.readUIntBE(23,3)!==0x9d012a ||
      (bytes.readUInt16LE(26)&0x3fff)!==(avatar ? 320 : 1200) ||
      (bytes.readUInt16LE(28)&0x3fff)!==(avatar ? 320 : 720)) return null;
  bytes.writeUInt32LE(bytes.length-8,4);
  return bytes;
}

// Solo se recibe un fotograma RGBA de dimensiones fijas, sin archivo ni metadatos.
export async function encodePicture(pixels:Uint8Array,kind:"avatar"|"cover") {
  const avatar = kind==="avatar";
  if (pixels.length !== (avatar ? 320*320 : 1200*720)*4) throw new Error("Tamaño incorrecto");
  const dir = await mkdtemp(join(tmpdir(),"nv-picture-"));
  try {
    const path = join(dir,"frame.rgba");
    await writeFile(path,pixels,{mode:0o600});
    for (const quality of ["82","60","35"]) {
      const output = join(dir,quality+".webp");
      await execute("ffmpeg",[
        "-nostdin","-v","error","-f","rawvideo","-pixel_format","rgba",
        "-video_size",avatar ? "320x320" : "1200x720","-i",path,"-frames:v","1",
        "-an","-map_metadata","-1","-pix_fmt","yuv420p","-c:v","libwebp",
        "-quality",quality,"-threads","1","-f","webp",output
      ],{encoding:"buffer" as const,timeout:8000,killSignal:"SIGKILL" as const,maxBuffer:4194304,
        env:{NODE_ENV:process.env.NODE_ENV,PATH:"/usr/bin:/bin",LC_ALL:"C"}});
      const bytes = pictureBytes((await readFile(output)).toString("base64"),kind);
      if (bytes) return bytes.toString("base64");
    }
    throw new Error("Imagen demasiado compleja");
  } finally { await rm(dir,{recursive:true,force:true}); }
}
