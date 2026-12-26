import { createClient } from "@/lib/supabase/server";
import { prepareVideo, type CutIssue } from "@/features/video/inspect";
import { previewBytes } from "@/features/video/preview";
import { validRange } from "@/features/studios/trim";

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
    if (request.headers.get("content-type")!=="video/mp4") return fail(415);
    const db=await createClient();
    const {data:{user},error}=await db.auth.getUser();
    if (!user || error) return fail(401);
    if (request.headers.get("x-nv-profile")!==user.id) return fail(403);
    const result=await db.from("profiles").select("user_type").eq("id",user.id).single();
    if (result.error || result.data?.user_type!=="professional") return fail(403);
    const start=Number(request.headers.get("x-nv-start") ?? NaN);
    const end=Number(request.headers.get("x-nv-end") ?? NaN);
    const size=Number(request.headers.get("x-nv-bytes"));
    if (!validRange(start,end,180000) || !Number.isSafeInteger(size) || size<12) return fail(400);
    if (size>previewBytes) return fail(413);
    if (jobs>=1) return fail(429);
    const reader=request.body?.getReader();
    if (!reader) return fail(400);
    jobs++;
    const timer=setTimeout(()=>{void reader.cancel().catch(()=>{});},45000);
    try {
      const bytes=new Uint8Array(size);
      let offset=0;
      while (true) {
        const {value,done}=await reader.read();
        if (done) break;
        if (offset+value.length>size) { await reader.cancel(); return fail(413); }
        bytes.set(value,offset);
        offset+=value.length;
      }
      clearTimeout(timer);
      if (offset!==size || request.signal.aborted) return fail(400);
      let issue:CutIssue="source";
      const result=await prepareVideo(bytes,previewBytes,{
        start,end,atEnd:request.headers.get("x-nv-at-end")==="1",
        onIssue:code=>{issue=code;}
      });
      if(!result) return new Response(null,{status:422,headers:{...headers,"x-nv-issue":issue}});
      return new Response(new Uint8Array(result.file),{headers:{...headers,"Content-Type":"video/mp4"}});
    } finally { clearTimeout(timer); jobs--; }
  } catch { return fail(503); }
}
