import { createClient } from "@/lib/supabase/server";
import { serverClient } from "@/lib/supabase/audioServer";
import { listeningCopy } from "@/features/audio/inspect";
import { pilot } from "@/features/audio/pilot";

export const runtime = "nodejs";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin", "Vary": "Cookie, X-NV-Demo" };
const stop = (status: number) => new Response(null, { status, headers });

export async function GET(request: Request) {
  try {
    if (request.headers.get("sec-fetch-site") === "cross-site") return stop(403);
    const session = await createClient();
    const { data: { user }, error } = await session.auth.getUser();
    if (error || !user) return stop(401);
    const id = request.headers.get("x-nv-demo");
    if (!id || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)) return stop(404);

    // Ambas consultas pasan por la sesión del oyente, también si es el titular.
    async function visible() {
      const row = await session.from("voice_demos").select("profile_id,id")
        .eq("id", id).eq("status", "published").maybeSingle();
      if (row.error) throw new Error("Consulta de demo");
      if (!row.data) return null;
      const profile = await session.from("nv_professional_directory").select("id")
        .eq("id", row.data.profile_id).maybeSingle();
      if (profile.error) throw new Error("Consulta de perfil");
      return profile.data ? row.data : null;
    }
    const demo = await visible();
    if (!demo) return stop(404);
    const admin = serverClient();
    if (!admin) return stop(503);
    const file = await admin.storage.from("nextvoice-demos")
      .download(demo.profile_id + "/" + demo.id + ".mp3");
    if (file.error || !file.data || file.data.size > pilot.maxBytes) return stop(502);
    const audio = await listeningCopy(new Uint8Array(await file.data.arrayBuffer()));
    if ((await visible())?.profile_id !== demo.profile_id) return stop(404);
    return new Response(audio, { headers: { ...headers, "Content-Type": "audio/mpeg" } });
  } catch { return stop(503); }
}
