import { createClient } from "@/lib/supabase/server";
import { readScene, sceneRange, sceneBytes } from "@/features/community/sceneFile";

export const runtime="nodejs";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff",
  "Cross-Origin-Resource-Policy":"same-origin","Vary":"Cookie, Range"};
const fail=(status:number)=>new Response(null,{status,headers});

export async function GET(request:Request) {
  try {
    if(request.headers.get("sec-fetch-site")==="cross-site") return fail(403);
    const db=await createClient();
    const auth=await db.auth.getUser();
    if(auth.error || !auth.data.user) return fail(401);
    const range=request.headers.get("range");
    const span=sceneRange(range,sceneBytes);
    if(!span) return new Response(null,{status:416,headers:{...headers,"Content-Range":"bytes */"+sceneBytes}});
    const file=await readScene();
    if(!file) return fail(404);
    const {start,end}=span;
    const out=new Headers(headers);
    out.set("Content-Type","video/mp4");
    out.set("Accept-Ranges","bytes");
    out.set("Content-Length",String(end-start+1));
    if(range) out.set("Content-Range","bytes "+start+"-"+end+"/"+sceneBytes);
    return new Response(new Uint8Array(file.subarray(start,end+1)),{status:range ? 206 : 200,headers:out});
  } catch(error) {
    return fail((error as NodeJS.ErrnoException)?.code==="ENOENT" ? 404 : 503);
  }
}
