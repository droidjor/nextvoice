import { createClient } from "@/lib/supabase/server";
import { makeMp3 } from "@/features/studios/mp3";
import { bytesPerMs,maxMs,minMs } from "@/features/studios/trim";

export const runtime="nodejs";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff",
  "Cross-Origin-Resource-Policy":"same-origin"};
const fail=(status:number)=>new Response(null,{status,headers});
let jobs=0;

export async function POST(request:Request) {
  try {
    const origin=request.headers.get("origin");
    if (!origin || origin==="null" || new URL(origin).host!==request.headers.get("host") ||
        request.headers.get("sec-fetch-site")==="cross-site") return fail(403);
    if (request.headers.get("content-type")!=="application/octet-stream") return fail(415);
    const db=await createClient();
    const {data:{user},error}=await db.auth.getUser();
    if (!user || error) return fail(401);
    if (request.headers.get("x-nv-profile")!==user.id) return fail(403);
    const result=await db.from("profiles").select("user_type").eq("id",user.id).single();
    if (result.error || result.data?.user_type!=="professional") return fail(403);
    const size=Number(request.headers.get("x-nv-ms"));
    const reader=request.body?.getReader();
    if (!reader || !Number.isInteger(size) || size<minMs || size>maxMs) return fail(400);
    if (jobs>=2) return fail(429);
    jobs++;
    try {
      const pcm=new Uint8Array(size*bytesPerMs);
      let offset=0;
      while (true) {
        const {value,done}=await reader.read();
        if (done) break;
        if (offset+value.length>pcm.length) { await reader.cancel(); return fail(413); }
        pcm.set(value,offset);
        offset+=value.length;
      }
      if (offset!==pcm.length) return fail(400);
      const mp3=await makeMp3(pcm);
      return new Response(new Uint8Array(mp3),{headers:{...headers,"Content-Type":"audio/mpeg"}});
    } finally { jobs--; }
  } catch { return fail(503); }
}
