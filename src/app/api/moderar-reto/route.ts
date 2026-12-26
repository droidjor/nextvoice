import {createClient} from "@/lib/supabase/server";
import {serverClient} from "@/lib/supabase/audioServer";
import {challenge,draftBucket,draftPath,type Draft} from "@/features/community/draft";
import {allowedDecision,reviewable,type Reason,type State} from "@/features/community/review";

export const runtime="nodejs";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Cross-Origin-Resource-Policy":"same-origin"};
const fail=(status:number)=>new Response(null,{status,headers});
type Row={challenge_reports?:{reason:Reason}[];id:string;state:State;submitted_at:string;challenge_drafts:Draft & {profile_id:string}};

async function handle(request:Request) {
  const origin=request.headers.get("origin");
  if(request.headers.get("sec-fetch-site")==="cross-site" ||
    (request.method==="PATCH" && (!origin || origin==="null" || new URL(origin).host!==request.headers.get("host")))) return fail(403);
  const db=await createClient();
  const auth=await db.auth.getUser();
  const user=auth.data.user;
  if(auth.error || !user?.id) return fail(401);
  const uid:string=user.id;
  if(request.headers.get("x-nv-profile")!==uid) return fail(403);
  const admin=serverClient();
  if(!admin) return fail(503);
  const authorized=async()=>{
    const check=await admin.from("challenge_moderators").select("profile_id").eq("profile_id",uid).maybeSingle();
    return !check.error && check.data?.profile_id===uid;
  };
  if(!await authorized()) return fail(403);
  const id=request.headers.get("x-nv-entry");
  if(id!==null && !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) return fail(400);
  const rows=()=>admin.from("challenge_entries")
    .select("id,state,submitted_at,challenge_reports(reason),challenge_drafts!inner(profile_id,revision,kind,duration_ms,size_bytes)")
    .eq("challenge_drafts.challenge",challenge).neq("challenge_drafts.profile_id",uid)
    .in("state",["pending","approved"]);
  if(id===null) {
    if(request.method!=="GET") return fail(400);
    const state=request.headers.get("x-nv-state");
    if(state!=="pending" && state!=="approved") return fail(400);
    const result=await rows().eq("state",state).order("submitted_at").order("id").limit(50);
    if(result.error) return fail(503);
    const items=(result.data as unknown as Row[]).filter(row=>reviewable(uid,row.challenge_drafts.profile_id,row.state))
      .map(({id,state,submitted_at,challenge_drafts:d,challenge_reports})=>({
        id,state,submitted_at,kind:d.kind,duration_ms:d.duration_ms,
        reports:(challenge_reports ?? []).map(report=>report.reason)
      })).sort((a,b)=>b.reports.length-a.reports.length);
    return Response.json({items},{headers});
  }
  async function lookup(key:string) {
    const result=await rows().eq("id",key).maybeSingle();
    if(result.error) throw new Error();
    const row=result.data as unknown as Row|null;
    return row && reviewable(uid,row.challenge_drafts.profile_id,row.state) ? row : null;
  }
  const row=await lookup(id);
  if(!row || request.headers.get("x-nv-state")!==row.state) return fail(409);
  if(request.method==="PATCH") {
    const decision=request.headers.get("x-nv-decision");
    const reason=request.headers.get("x-nv-reason");
    if(!allowedDecision(row.state,decision,reason)) return fail(400);
    const result=await admin.rpc("nv_review_entry",{p_actor:uid,p_entry:id,p_decision:decision,p_reason:reason});
    if(result.error) return fail(503);
    return result.data===true ? new Response(null,{status:204,headers}) : fail(409);
  }
  const file=row.challenge_drafts;
  const config=await admin.storage.getBucket(draftBucket);
  if(config.error || config.data?.public!==false) return fail(503);
  const result=await admin.storage.from(draftBucket).download(draftPath(file.profile_id,file));
  if(result.error || !result.data || result.data.size!==file.size_bytes) return fail(502);
  const fresh=await lookup(id);
  if(!await authorized() || fresh?.state!==row.state || fresh.challenge_drafts.revision!==file.revision) return fail(409);
  return new Response(result.data,{headers:{...headers,"Content-Type":file.kind==="audio"?"audio/mpeg":"video/mp4"}});
}
async function route(request:Request) {
  try {return await handle(request);} catch {return fail(503);}
}
export {route as GET,route as PATCH};
