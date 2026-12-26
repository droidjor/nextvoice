import { serverClient } from "@/lib/supabase/audioServer";
import { createClient } from "@/lib/supabase/server";
import { sizes } from "@/features/identity/crop";
import { encodePicture, pictureBytes } from "@/features/identity/encode";

export const runtime = "nodejs";
const reply = (status:number) => new Response(null,{status,headers:{"Cache-Control":"no-store"}});
let jobs = 0;

async function readFrame(request:Request,length:number) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(length);
  let offset = 0;
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    if (offset+value.length>length) { await reader.cancel(); return null; }
    bytes.set(value,offset);
    offset+=value.length;
  }
  return offset===length ? bytes : null;
}

async function change(request:Request) {
  try {
    const origin = request.headers.get("origin");
    if (!origin || origin==="null" || new URL(origin).host!==request.headers.get("host") ||
        request.headers.get("sec-fetch-site")==="cross-site") return reply(403);
    const kind = request.headers.get("x-nv-kind");
    if (kind!=="avatar" && kind!=="cover") return reply(400);
    const db = await createClient();
    const {data:{user},error} = await db.auth.getUser();
    if (error || !user) return reply(401);
    if (request.headers.get("x-nv-profile")!==user.id) return reply(403);
    const admin = serverClient();
    if (!admin) return reply(503);
    if (request.method==="DELETE") {
      const result = await admin.from("profile_pictures").delete().eq("profile_id",user.id).eq("kind",kind);
      return reply(result.error ? 503 : 204);
    }
    if (request.headers.get("content-type")!=="application/octet-stream") return reply(415);
    if (jobs>=2) return reply(429);
    jobs++;
    try {
      const [w,h] = sizes[kind];
      const bytes = await readFrame(request,w*h*4);
      if (!bytes) return reply(400);
      const webp = await encodePicture(bytes,kind);
      const result = await admin.from("profile_pictures").upsert({profile_id:user.id,kind,webp},
        {onConflict:"profile_id,kind"});
      return reply(result.error ? 503 : 204);
    } finally { jobs--; }
  } catch { return reply(503); }
}
export async function POST(request:Request) { return change(request); }
export async function DELETE(request:Request) { return change(request); }

// Leer únicamente la portada autorizada por la vista de 026 con la sesión actual.
export async function GET(request:Request) {
  try {
    const site = request.headers.get("sec-fetch-site");
    if (site==="cross-site" || site==="same-site") return reply(403);
    const id = new URL(request.url).searchParams.get("cover");
    if (!id || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) return reply(400);
    const db = await createClient();
    const auth = await db.auth.getUser();
    if (auth.error || !auth.data.user) return reply(401);
    const result = await db.from("nv_visible_pictures").select("webp")
      .eq("profile_id",id).eq("kind","cover").maybeSingle();
    if (result.error) return reply(503);
    if (!result.data) return reply(204);
    const bytes = pictureBytes(result.data.webp,"cover");
    if (!bytes) return reply(422);
    return new Response(new Uint8Array(bytes),{headers:{
      "Content-Type":"image/webp","Cache-Control":"private, no-store","Vary":"Cookie",
      "Cross-Origin-Resource-Policy":"same-origin","X-Content-Type-Options":"nosniff"
    }});
  } catch { return reply(503); }
}
