import { serverClient } from "@/lib/supabase/audioServer";
import { createClient } from "@/lib/supabase/server";
import { previewBytes } from "@/features/video/preview";

export const runtime = "nodejs";
const headers = {"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff",
  "Cross-Origin-Resource-Policy":"same-origin",Vary:"Cookie, X-NV-Video, X-NV-Poster"};
const stop = (status:number) => new Response(null,{status,headers});

export async function GET(request:Request) {
  try {
    if (request.headers.get("sec-fetch-site") === "cross-site") return stop(403);
    const db = await createClient();
    const auth = await db.auth.getUser();
    if (auth.error || !auth.data.user) return stop(401);
    const id = request.headers.get("x-nv-video");
    if (!id || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) return stop(404);
    async function visible(key:string) {
      const row = await db.from("nv_visible_videos").select("profile_id").eq("id",key).maybeSingle();
      if (row.error) throw row.error;
      return row.data?.profile_id;
    }
    const owner = await visible(id);
    if (!owner) return stop(404);
    const admin = serverClient();
    if (!admin) return stop(503);
    if (request.headers.get("x-nv-poster") === "1") {
      const poster = await admin.from("video_posters").select("webp").eq("video_id",id).maybeSingle();
      if (poster.error || !poster.data || await visible(id) !== owner) return stop(404);
      return new Response(new Uint8Array(Buffer.from(poster.data.webp,"base64")),
        {headers:{...headers,"Content-Type":"image/webp"}});
    }
    const bucket = "nextvoice-videos";
    const config = await admin.storage.getBucket(bucket);
    if (config.error || config.data?.public !== false) return stop(503);
    const file = await admin.storage.from(bucket).download(owner+"/"+id+".mp4");
    if (file.error || !file.data || file.data.size > previewBytes) return stop(502);
    if (await visible(id) !== owner) return stop(404);
    return new Response(file.data,{headers:{...headers,"Content-Type":"video/mp4"}});
  } catch { return stop(503); }
}
