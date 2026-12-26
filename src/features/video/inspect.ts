import { execFile } from "node:child_process";
import { mkdtemp, writeFile, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const execute = promisify(execFile);
const options = {
  encoding: "utf8" as const, timeout: 45000, killSignal: "SIGKILL" as const, maxBuffer: 128000,
  env: { NODE_ENV: process.env.NODE_ENV, PATH: "/usr/bin:/bin", LC_ALL: "C" },
};
const input = ["-v","error","-max_alloc","67108864","-protocol_whitelist","file",
  "-f","mov","-enable_drefs","0","-use_absolute_path","0"];
type Track = { codec_name:string; codec_type:string; duration?:string; width:number; height:number;
  channels?:number; disposition?:{attached_pic?:number} };

async function probe(path:string, maxDuration=30000) {
  const { stdout } = await execute("ffprobe", [...input, "-show_entries",
    "format=duration:format_tags=major_brand:stream=codec_type,codec_name,duration,width,height,channels:stream_disposition=attached_pic",
    "-of","json",path],options);
  const {streams,format} = JSON.parse(stdout) as {
    streams:Track[]; format:{duration:string;tags?:{major_brand?:string}};
  };
  if (!/^(isom|iso[2-9]|mp4[12]|avc1|M4V )$/.test(format.tags?.major_brand ?? "")) return null;
  const videos = streams.filter(s => s.codec_type === "video");
  const sound = streams.filter(s => s.codec_type === "audio");
  const video = videos[0];
  if (videos.length !== 1 || sound.length > 1 || streams.length !== 1 + sound.length ||
      video.codec_name !== "h264" || video.disposition?.attached_pic ||
      sound.some(s => s.codec_name !== "aac" || (s.channels ?? 0) > 2)) return null;
  const {width,height} = video;
  const duration_ms = Math.ceil(1000 * Math.max(Number(format.duration),
    ...streams.map(s => Number(s.duration ?? 0))));
  if (![width,height,duration_ms].every(n => Number.isSafeInteger(n) && n > 0) ||
      Math.max(width,height) > 1280 || Math.min(width,height) > 720 || duration_ms > maxDuration) return null;
  return { width, height, duration_ms };
}

export type CutIssue="source"|"interval"|"encode"|"output"|"timing";
type Cut={start:number;end:number;atEnd?:boolean;onIssue?:(code:CutIssue)=>void};

// Rehacer el contenedor evita guardar pistas ocultas, ubicación y metadatos de origen.
export async function prepareVideo(bytes: Uint8Array, limit:number, range?:Cut) {
  let phase:CutIssue="source";
  function reject(code:CutIssue) {
    range?.onIssue?.(code);
    return null;
  }
  if (bytes.length < 12 || bytes.length > limit || Buffer.from(bytes.subarray(4,8)).toString() !== "ftyp") return reject("source");
  const dir = await mkdtemp(join(tmpdir(),"nv-video-"));
  try {
    const source = join(dir,"input.mp4"), target = join(dir,"clip.mp4");
    await writeFile(source,bytes,{mode:0o600});
    const original=await probe(source,range ? 180000 : 30000);
    if (!original) return reject("source");
    let duration=30000;
    if (range) {
      const {start,end}=range;
      // El navegador puede incluir una fracción adicional al llegar al final del MP4.
      const excess=end-original.duration_ms;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start<0 ||
          end-start>30000 || end>180000 || (excess>0 && (!range.atEnd || excess>40)))
        return reject("interval");
      duration=Math.min(end,original.duration_ms)-start;
      if(duration<100) return reject("interval");
    }
    phase="encode";
    const seek=range ? ["-ss",String(range.start/1000)] : [];
    await execute("ffmpeg", ["-nostdin","-xerror",...input,"-threads","2","-max_pixels","1048576",
      ...seek,"-i",source,"-map","0:v:0","-map","0:a:0?","-map_metadata","-1","-map_chapters","-1",
      "-t",String(duration/1000),...(range ? ["-r","30"] : ["-fpsmax","30"]),"-pix_fmt","yuv420p","-c:v","libx264","-preset","veryfast",
      "-threads","2","-crf","20","-maxrate","4M","-bufsize","4M","-c:a","aac","-b:a","160k",
      "-movflags","+faststart",target],options);
    phase="output";
    const size = (await stat(target)).size;
    if (!size || size > limit) return reject("output");
    const metadata = await probe(target);
    if (!metadata) return reject("output");
    if (range && Math.abs(metadata.duration_ms-duration)>90) return reject("timing");
    return { metadata: {...metadata,size_bytes:size}, file:await readFile(target) };
  } catch (e) {
    const error = e as NodeJS.ErrnoException;
    if (typeof error.code === "string" || error.message.includes("Unknown encoder")) throw e;
    return reject(phase);
  } finally { await rm(dir,{recursive:true,force:true}); }
}
