import { canWithdraw,submission,type Entry } from "@/features/community/submission";
import { randomUUID } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { serverClient } from "@/lib/supabase/audioServer";
import { inspectMp3,listeningCopy } from "@/features/audio/inspect";
import { prepareVideo } from "@/features/video/inspect";
import { challenge,draftBucket,draftFormat,draftPath,matchesDraft,type Draft } from "@/features/community/draft";

export const runtime="nodejs";
const headers={"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Cross-Origin-Resource-Policy":"same-origin"};
const fail=(status:number)=>new Response(null,{status,headers});
const fields="revision,kind,duration_ms,size_bytes";
let processing=false;

async function read(request:Request,limit:number) {
  const size=Number(request.headers.get("x-nv-bytes"));
  if(!Number.isSafeInteger(size) || size<1 || size>limit) return null;
  const reader=request.body?.getReader();
  if(!reader) return null;
  const bytes=new Uint8Array(size);
  const timer=setTimeout(()=>{void reader.cancel().catch(()=>{});},45000);
  try {
    let n=0;
    while(true) {
      const {value,done}=await reader.read();
      if(done) break;
      if(n+value.length>size) {await reader.cancel();return null;}
      bytes.set(value,n);
      n+=value.length;
    }
    return n===size ? bytes : null;
  } finally {clearTimeout(timer);}
}

async function handle(request:Request) {
  const origin=request.headers.get("origin");
  if(request.headers.get("sec-fetch-site")==="cross-site" ||
    (request.method!=="GET" && (!origin || origin==="null" || new URL(origin).host!==request.headers.get("host")))) return fail(403);
  const db=await createClient();
  const auth=await db.auth.getUser();
  const uid=auth.data.user?.id;
  if(auth.error || !uid) return fail(401);
  if(request.headers.get("x-nv-profile")!==uid) return fail(403);
  const profile=await db.from("profiles").select("user_type,username").eq("id",uid).single();
  if(profile.error || !["professional","fan"].includes(profile.data?.user_type)) return fail(403);
  const admin=serverClient();
  if(!admin) return fail(503);
  const table=()=>admin.from("challenge_drafts");
  const owner={profile_id:uid,challenge};
  const lookup=await table().select(fields).match(owner).maybeSingle();
  if(lookup.error) return fail(503);
  const old:Draft|null=lookup.data;
  const alias:string|null=profile.data?.username ?? null;
  const entries=()=>admin.from("challenge_entries");
  const entryFields="id,state,signature,alias_snapshot,review_reason";
  let entry:Entry|null=null;
  if(old) {
    const found=await entries().select(entryFields).eq("revision",old.revision).maybeSingle();
    if(found.error) return fail(503);
    entry=found.data;
  }
  if(request.method==="GET" && !request.headers.has("x-nv-revision"))
    return Response.json({draft:old,entry,alias},{headers});
  if(!matchesDraft(request.headers.get("x-nv-revision"),old)) return fail(409);
  const intent=request.headers.get("x-nv-intent");
  if(request.method==="PATCH" && intent==="withdraw") {
    if(!old || !entry || !canWithdraw(entry,request.headers.get("x-nv-entry"))) return fail(409);
    const removed=await entries().delete().match({revision:old.revision,id:entry.id,state:entry.state})
      .select("id").maybeSingle();
    if(removed.error) return fail(503);
    if(!removed.data) return fail(409);
    return Response.json({draft:old,entry:null,alias},{headers});
  }
  if(entry && request.method!=="GET") return fail(409);
  if(request.method==="PATCH" && (!old || intent!=="submit")) return fail(400);
  const config=await admin.storage.getBucket(draftBucket);
  if(config.error || config.data?.public!==false) return fail(503);
  const store=admin.storage.from(draftBucket);
  if(request.method==="PATCH" && old) {
    const choice=submission(request.headers.get("x-nv-signature"),request.headers.get("x-nv-rights"),
      alias,request.headers.get("x-nv-alias"));
    if(!choice) return fail(400);
    const check=await store.download(draftPath(uid,old));
    if(check.error || !check.data || check.data.size!==old.size_bytes) return fail(502);
    const inserted=await entries().insert({revision:old.revision,...choice}).select(entryFields).single();
    if(inserted.error) return fail(["23503","23505"].includes(inserted.error.code) ? 409 : 503);
    return Response.json({draft:old,entry:inserted.data,alias},{headers});
  }
  async function remove(draft:Draft) {
    try {return !(await store.remove([draftPath(owner.profile_id,draft)])).error;}
    catch {return false;}
  }
  async function finish(draft:Draft|null) {
    const cleanup=old ? await remove(old) : true;
    return Response.json({draft,cleanup,entry:null,alias},{headers});
  }
  if(request.method==="GET") {
    if(!old) return fail(404);
    const result=await store.download(draftPath(uid,old));
    if(result.error || !result.data || result.data.size!==old.size_bytes) return fail(502);
    return new Response(result.data,{headers:{...headers,"Content-Type":old.kind==="audio"?"audio/mpeg":"video/mp4"}});
  }
  if(request.method==="DELETE") {
    if(!old) return fail(409);
    const result=await table().delete().match({...owner,revision:old.revision}).select("revision").maybeSingle();
    if(result.error) return fail(result.error.code==="23503" ? 409 : 503);
    if(!result.data) return fail(409);
    return finish(null);
  }
  const mime=request.headers.get("content-type");
  const format=draftFormat(mime);
  if(!format || !mime) return fail(415);
  if(processing) return fail(429);
  processing=true;
  try {
    const bytes=await read(request,format.limit);
    if(!bytes) return fail(413);
    let file:Uint8Array;
    let duration:number;
    if(format.kind==="audio") {
      duration=await inspectMp3(bytes,30);
      if(!duration || duration>30000) return fail(422);
      file=await listeningCopy(bytes);
    } else {
      const clip=await prepareVideo(bytes,format.limit);
      if(!clip) return fail(422);
      file=clip.file;
      duration=clip.metadata.duration_ms;
    }
    if(!file.length || file.length>format.limit) return fail(413);
    if(request.signal.aborted) return fail(408);
    const next:Draft={revision:randomUUID(),kind:format.kind,duration_ms:duration,size_bytes:file.length};
    const upload=await store.upload(draftPath(uid,next),file,{contentType:mime,upsert:false,cacheControl:"0"});
    if(upload.error) return fail(502);
    const saved=old
      ? await table().update(next).match({...owner,revision:old.revision}).select("revision").maybeSingle()
      : await table().insert({...owner,...next}).select("revision").maybeSingle();
    // Ante respuesta incierta se conserva el objeto hasta reconciliarlo con la tabla.
    if(saved.error && !["23505","23503"].includes(saved.error.code)) return fail(503);
    if(saved.error || !saved.data) {
      await remove(next);
      return fail(409);
    }
    return await finish(next);
  } finally {processing=false;}
}

async function route(request:Request) {
  try {return await handle(request);} catch {return fail(503);}
}
export {route as GET,route as POST,route as DELETE,route as PATCH};
