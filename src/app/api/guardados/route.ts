import { createClient } from "@/lib/supabase/server";
import { validDemoId } from "@/features/audio/bookmarkState";

function reply(status: number, saved?: boolean) {
  return Response.json({ saved }, { status, headers: { "Cache-Control": "private, no-store" } });
}

async function update(request: Request) {
  try {
    const origin = request.headers.get("origin");
    if (request.headers.get("sec-fetch-site") === "cross-site" ||
        (origin && (origin === "null" || new URL(origin).host !== request.headers.get("host")))) return reply(403);
    const professional = request.headers.has("x-nv-professional");
    if (professional && request.headers.has("x-nv-demo")) return reply(400);
    const id = request.headers.get(professional ? "x-nv-professional" : "x-nv-demo");
    const table = professional ? "saved_professionals" : "saved_demos";
    const column = professional ? "professional_id" : "demo_id";
    if (!validDemoId(id)) return reply(400);
    const client = await createClient();
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return reply(401);
    if (user.id !== request.headers.get("x-nv-profile")) return reply(403);

    if (professional && id === user.id) return reply(409);

    // La sesión y las políticas de 010 y 011 determinan el titular. Nunca se envía en el INSERT.
    if (request.method === "PUT") {
      const added = professional
        ? await client.from("saved_professionals").insert({ professional_id: id })
        : await client.from("saved_demos").insert({ demo_id: id });
      if (added.error?.code === "42501") return reply(409);
      if (added.error && added.error.code !== "23505") return reply(503);
    } else {
      const removed = await client.from(table).delete()
        .eq("owner_id", user.id).eq(column, id);
      if (removed.error) return reply(503);
    }

    // Confirma también los intentos repetidos o realizados desde dos pestañas.
    const check = await client.from(table).select("owner_id")
      .eq("owner_id", user.id).eq(column, id).maybeSingle();
    if (check.error || Boolean(check.data) !== (request.method === "PUT")) return reply(503);
    return reply(200, Boolean(check.data));
  } catch { return reply(503); }
}
export { update as PUT, update as DELETE };
