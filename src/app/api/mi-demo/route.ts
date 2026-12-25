import { serverClient } from "@/lib/supabase/audioServer";
import { demoDetails, moveDemo, publishedOrder } from "@/features/audio/presentation";
import { nextStatus } from "@/features/audio/publication";
import { createClient } from "@/lib/supabase/server";
import { inspectMp3 } from "@/features/audio/inspect";
import { freeSlot, pilot } from "@/features/audio/pilot";

export const runtime = "nodejs";
const bucket = "nextvoice-demos";
const fields = "id,title,status,duration_ms,size_bytes,created_at,slot,category,display_order";
const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
const reply = (value: unknown, status = 200) => Response.json(value, { status, headers });
const fail = (error: string, status = 400) => reply({ error }, status);

async function readFile(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(pilot.maxBytes);
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (length + value.length > bytes.length) {
      await reader.cancel();
      return null;
    }
    bytes.set(value, length);
    length += value.length;
  }
  return length ? bytes.slice(0, length) : null;
}

async function handle(request: Request) {
  const origin = request.headers.get("origin");
  if ((origin && (origin === "null" || new URL(origin).host !== request.headers.get("host"))) ||
      request.headers.get("sec-fetch-site") === "cross-site") return fail("Origen no válido.", 403);
  const session = await createClient();
  const { data: { user }, error } = await session.auth.getUser();
  if (error || !user) return fail("Inicia sesión de nuevo.", 401);
  const uid = user.id;
  // El identificador de la pantalla solo detecta un cambio de cuenta.
  if (request.headers.get("x-nv-profile") !== uid) return fail("La sesión ha cambiado. Recarga la página.", 403);
  const result = await session.from("profiles").select("user_type,profile_visibility,username").eq("id", uid).single();
  if (result.error || result.data?.user_type !== "professional") return fail("Se requiere perfil profesional.", 403);

  const lookup = await session.from("voice_demos").select(fields).eq("profile_id", uid).order("slot");
  if (lookup.error) return fail("No se pudo consultar la reserva de audio.", 503);
  const demos = lookup.data ?? [];
  const expectedId = request.headers.get("x-nv-demo");
  const demo = demos.find(row => row.id === expectedId);
  const admin = serverClient();
  if (!admin) return fail("Falta configurar la clave secreta de audio en el servidor.", 503);
  const store = admin.storage.from(bucket);
  const path = (id: string) => uid + "/" + id + ".mp3";

  if (request.method === "GET") {
    if (!expectedId) return reply({ demos });
    if (!demo || demo.id !== expectedId || !["private", "published"].includes(demo.status)) return fail("Demo no disponible.", 404);
    const audio = await store.download(path(demo.id));
    if (audio.error || !audio.data) return fail("No se pudo recuperar el audio.", 502);
    return new Response(audio.data, { headers: { ...headers, "Content-Type": "audio/mpeg" } });
  }

  const details = () => demoDetails(request.headers.get("x-nv-title"), request.headers.get("x-nv-category") ?? "other");
  const published = publishedOrder(demos);

  if (request.method === "PATCH") {
    if (!demo || expectedId !== demo.id) return fail("La demo ha cambiado. Recarga el perfil.", 409);
    const action = request.headers.get("x-nv-action");
    if (action === "edit") {
      const values = details();
      if (!values || !["private", "published"].includes(demo.status)) return fail("Revisa el título y la categoría.");
      const changed = await admin.from("voice_demos").update(values)
        .eq("profile_id", uid).eq("id", demo.id).eq("status", demo.status).select(fields).single();
      if (changed.error || !changed.data) return fail("La demo ha cambiado. Recarga el perfil.", 409);
      return reply({ demo: changed.data });
    }
    if (action === "first" || action === "up" || action === "down") {
      const before = published.map(row => row.id);
      const after = moveDemo(before, demo.id, action);
      if (!after || request.headers.get("x-nv-order") !== before.join(","))
        return fail("El orden ha cambiado. Recarga el perfil.", 409);
      const moved = await admin.rpc("nv_reorder_demos", { p_owner: uid, p_before: before, p_after: after });
      if (moved.error || moved.data !== true) return fail("No se confirmó el orden. Recarga el perfil.", 409);
      return reply({ order: after });
    }
    const visible = result.data.profile_visibility === "public" && Boolean(result.data.username);
    if (action === "publish" && !visible)
      return fail("Guarda el perfil como público y con nombre de usuario antes de publicar.", 409);
    const status = nextStatus(demo.status, action, visible);
    if (!status) return fail("Cambio de estado no permitido. Recarga el perfil.", 409);
    const display_order = status === "published" ? (published.at(-1)?.display_order ?? 0) + 1 : 0;
    const changed = await admin.from("voice_demos").update({ status, display_order })
      .eq("profile_id", uid).eq("id", demo.id).eq("status", demo.status).select(fields).single();
    if (changed.error || !changed.data) return fail("No se confirmó el cambio. Recarga el perfil.", 409);
    return reply({ demo: changed.data });
  }

  if (request.method === "DELETE") {
    if (!demo || expectedId !== demo.id) return fail("Actualiza la demo antes de eliminar.", 409);
    if (demo.status === "pending" && Date.now() - Date.parse(demo.created_at) < 600000)
      return fail("Subida en curso. Espera diez minutos para limpiar una reserva interrumpida.", 409);
    if (!["private", "pending", "deleting"].includes(demo.status)) return fail("Estado incompatible.", 409);
    const marked = await admin.from("voice_demos").update({ status: "deleting" })
      .eq("profile_id", uid).eq("id", demo.id).eq("status", demo.status).select("id").single();
    if (marked.error) return fail("La demo ha cambiado. Recarga el perfil.", 409);
    const deleted = await store.remove([path(demo.id)]);
    if (deleted.error) return fail("El archivo sigue pendiente de eliminación. Recarga y reintenta.", 502);
    const cleared = await admin.from("voice_demos").delete()
      .eq("profile_id", uid).eq("id", demo.id).eq("status", "deleting").select("id").single();
    if (cleared.error) return fail("Falta liberar la reserva. Recarga y reintenta.", 502);
    return reply({ demo: null });
  }

  if (request.method !== "POST") return fail("Método no admitido.", 405);
  const slot = freeSlot(demos);
  if (!slot) return fail("Ya tienes cuatro demos o reservas. Libera una antes de subir otra.", 409);
  if (request.headers.get("content-type") !== "audio/mpeg") return fail("Elige un MP3.", 415);
  if (Number(request.headers.get("content-length")) > pilot.maxBytes) return fail("Máximo 3 MiB.", 413);
  const values = details();
  if (!values) return fail("Elige una categoría y escribe un título de 1 a 100 caracteres.");
  const bytes = await readFile(request);
  if (!bytes) return fail("El archivo está vacío o supera los 3 MiB.", 413);
  let ms: number;
  try { ms = await inspectMp3(bytes, pilot.seconds); }
  catch { return fail("Comprueba FFmpeg, ffprobe y los permisos temporales del servidor.", 503); }
  if (!ms) return fail("No se pudo decodificar el MP3.", 422);
  if (ms > pilot.seconds * 1000) return fail("El audio supera los 30 segundos.", 422);

  const config = await admin.storage.getBucket(bucket);
  if (!config.data || config.data.public !== false || Number(config.data.file_size_limit) !== pilot.maxBytes ||
      config.data.allowed_mime_types?.length !== 1 || config.data.allowed_mime_types[0] !== "audio/mpeg")
    return fail("Revisa la privacidad, tamaño y formato del contenedor de demos.", 503);
  const reserved = await admin.from("voice_demos").insert({
    profile_id: uid, slot, ...values, size_bytes: bytes.length, duration_ms: ms,
  }).select("id").single();
  if (reserved.error || !reserved.data) return reserved.error?.code === "23505"
    ? fail("Otra subida ocupó ese hueco. Recarga el perfil e inténtalo de nuevo.", 409)
    : fail("No se pudo reservar la demo. Revisa la configuración del servidor.", 502);
  const id = reserved.data.id;
  const uploaded = await store.upload(path(id), bytes, {
    contentType: "audio/mpeg", upsert: false, cacheControl: "0",
  });
  if (uploaded.error) {
    // Conservar la referencia en caso de respuesta ambigua de Storage.
    return fail("Subida incompleta. Recarga y limpia la reserva al pasar diez minutos.", 502);
  }
  const saved = await admin.from("voice_demos").update({ status: "private" })
    .eq("profile_id", uid).eq("id", id).eq("status", "pending").select(fields).single();
  if (saved.error) return fail("No se confirmó el guardado. Recarga para comprobar la reserva.", 502);
  return reply({ demo: saved.data }, 201);
}

async function dispatch(request: Request) {
  try { return await handle(request); }
  catch { return fail("Fallo de comunicación. Recarga antes de reintentar.", 503); }
}
export { dispatch as GET, dispatch as POST, dispatch as PATCH, dispatch as DELETE };
