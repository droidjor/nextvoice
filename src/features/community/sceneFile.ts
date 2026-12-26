import { createHash } from "node:crypto";
import { readFile,stat } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";

// Copia editorial independiente de las bibliotecas de los usuarios.
export const sceneBytes=4302164;
export const sceneHash="9938ad3e063333dbe906cb70e5d05c183526f3826d92b7813ea0dc9d984d5062";

export async function readScene() {
  const path=join(homedir(),".local","share","nextvoice","retos","el-quinto-eco.mp4");
  const info=await stat(path);
  if(!info.isFile() || info.size!==sceneBytes) return null;
  const bytes=await readFile(path);
  return createHash("sha256").update(bytes).digest("hex")===sceneHash ? bytes : null;
}

export function sceneRange(header:string|null,size:number) {
  if(header===null) return {start:0,end:size-1};
  const match=/^bytes=(\d*)-(\d*)$/i.exec(header.trim());
  if(!match || (!match[1] && !match[2])) return null;
  const first=Number(match[1]),last=Number(match[2]);
  if(!Number.isSafeInteger(first) || !Number.isSafeInteger(last)) return null;
  const start=match[1] ? first : Math.max(0,size-last);
  const end=match[1] && match[2] ? Math.min(last,size-1) : size-1;
  return start<=end ? {start,end} : null;
}
