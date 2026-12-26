import {createClient} from "@/lib/supabase/server";
import {serverClient} from "@/lib/supabase/audioServer";
import {draftBucket,draftPath} from "@/features/community/draft";
import {summary,validChoice} from "@/features/community/reactions";
import {reasons} from "@/features/community/review";
import {wallItem,unchanged,validEntry,type InternalTake} from "@/features/community/wallData";

export const runtime="nodejs";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Cross-Origin-Resource-Policy":"same-origin"};
const fail=(status:number)=>new Response(null,{status,headers});

async function handle(request:Request) {
  const h=request.headers;
  const report=request.method==="POST";
  const react=request.method==="PUT";
  const origin=h.get("origin");
  if(h.get("sec-fetch-site")==="cross-site" ||
    ((report || react) && (!origin || origin==="null" || new URL(origin).host!==h.get("host")))) return fail(403);
  const db=await createClient();
  const auth=await db.auth.getUser();
  const uid=auth.data.user?.id;
  if(auth.error || !uid) return fail(401);
  if(h.get("x-nv-profile")!==uid) return fail(403);
  const id=h.get("x-nv-entry");
  if((report || react || id!==null) && !validEntry(id)) return fail(400);
  const admin=serverClient();
  if(!admin) return fail(503);
  const params={p_viewer:uid,p_entry:id};
  if(report) {
    const reason=h.get("x-nv-reason");
    if(!reason || !Object.prototype.hasOwnProperty.call(reasons,reason)) return fail(400);
    const res=await admin.rpc("nv_report_entry",{...params,p_reason:reason});
    if(res.error) return fail(503);
    return res.data===true ? new Response(null,{status:204,headers}) : fail(404);
  }
  if(react) {
    const choice=h.get("x-nv-reaction");
    if(choice!=="none" && !validChoice(choice)) return fail(400);
    const saved=await admin.rpc("nv_react",{...params,p_choice:choice});
    if(saved.error) return fail(503);
    if(saved.data!==true) return fail(404);
  }
  if(react || id===null) {
    const res=await admin.rpc("nv_reacted_wall",params);
    if(res.error || !Array.isArray(res.data)) return fail(503);
    const items=res.data.map((row:InternalTake & Record<string,unknown>)=>({
      ...wallItem(row,uid),...summary(row)
    }));
    if(react && !items.length) return fail(404);
    return Response.json({items},{headers});
  }
  const lookup=async():Promise<InternalTake[]>=>{
    const res=await admin.rpc("nv_wall",params);
    if(res.error || !Array.isArray(res.data)) throw new Error();
    return res.data;
  };
  const rows=await lookup();
  const file=rows.find(row=>row.id===id);
  if(!file) return fail(404);
  const config=await admin.storage.getBucket(draftBucket);
  if(config.error || config.data?.public!==false) return fail(503);
  const result=await admin.storage.from(draftBucket).download(draftPath(file.profile_id,file));
  if(result.error || !result.data || result.data.size!==file.size_bytes) return fail(502);
  if(!unchanged(file,(await lookup())[0])) return fail(404);
  return new Response(result.data,{headers:{...headers,"Content-Type":file.kind==="audio"?"audio/mpeg":"video/mp4"}});
}
async function route(request:Request) {
  try {return await handle(request);} catch {return fail(503);}
}
export {route as GET,route as POST,route as PUT};
