import { visibilityChange } from "@/features/video/visibility";
import { profilePath } from "@/features/profiles/directory";
import { serverClient } from "@/lib/supabase/audioServer";
import { createClient } from "@/lib/supabase/server";
import { nextSlot, videoTitle } from "@/features/video/library";
import { videoPoster } from "@/features/video/poster";
import { prepareVideo } from "@/features/video/inspect";
import { previewBytes } from "@/features/video/preview";

export const runtime = "nodejs";
const bucket = "nextvoice-videos";
const fields = "id,slot,title,status,duration_ms,width,height,size_bytes,created_at";
const headers = { "Cache-Control":"private, no-store", "X-Content-Type-Options":"nosniff",
  "Cross-Origin-Resource-Policy":"same-origin", Vary:"Cookie, X-NV-Profile, X-NV-Video" };
const reply = (value:unknown,status=200) => Response.json(value,{status,headers});
const fail = (error:string,status:number) => reply({error},status);
let processing = false;
const generating = new Map<string,Promise<string>>();

async function posterFor(id:string, make:()=>Promise<string>) {
  const running = generating.get(id);
  if (running) return running;
  if (generating.size >= 4) throw new Error("Miniaturas ocupadas");
  const task = make();
  generating.set(id,task);
  try { return await task; }
  finally { generating.delete(id); }
}

async function readClip(request:Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  let length = 0;
  const parts:Uint8Array[] = [];
  while (true) {
    const {value,done} = await reader.read();
    if (done) break;
    length += value.length;
    if (length > previewBytes) { await reader.cancel(); return null; }
    parts.push(value);
  }
  const expected = request.headers.get("content-length");
  if (expected !== null && Number(expected) !== length) return null;
  return length ? Buffer.concat(parts,length) : null;
}

async function handle(request:Request) {
  const origin = request.headers.get("origin");
  if ((origin && (origin === "null" || new URL(origin).host !== request.headers.get("host"))) ||
      request.headers.get("sec-fetch-site") === "cross-site") return fail("Origen no válido.",403);
  const session = await createClient();
  const {data:{user},error} = await session.auth.getUser();
  if (!user || error) return fail("Vuelve a iniciar sesión.",401);
  const uid = user.id;
  if (request.headers.get("x-nv-profile") !== uid) return fail("La sesión ha cambiado. Recarga el perfil.",403);
  const profile = await session.from("profiles").select("user_type").eq("id",uid).single();
  if (profile.error || profile.data?.user_type !== "professional") return fail("Se requiere perfil profesional.",403);
  const admin = serverClient();
  if (!admin) return fail("Revisa la configuración del servidor.",503);
  // Solo el servidor puede ver y recuperar reservas incompletas del titular autenticado.
  const lookup = await admin.from("profile_videos").select(fields).eq("profile_id",uid).order("slot");
  if (lookup.error) return fail("No se pudo consultar tu vídeo.",503);
  const videos = lookup.data ?? [];
  const id = request.headers.get("x-nv-video");
  const video = videos.find(row => row.id === id);
  const path = (key:string) => uid + "/" + key + ".mp4";
  if (request.method === "GET" && !id) return reply({videos});
  if (request.method === "POST" && request.headers.get("x-nv-poster") === "1") {
    if (!video || !["private","published"].includes(video.status)) return fail("Vídeo no disponible.",404);
    try {
      const key = video.id;
      const webp = await posterFor(key,async () => {
        const cache = await admin.from("video_posters").select("webp").eq("video_id",key).maybeSingle();
        if (cache.error) throw cache.error;
        if (cache.data) return cache.data.webp as string;
        const config = await admin.storage.getBucket(bucket);
        if (config.error || config.data?.public !== false) throw new Error("Contenedor no privado");
        const source = await admin.storage.from(bucket).download(path(key));
        if (source.error || !source.data || source.data.size !== video.size_bytes ||
            source.data.size > previewBytes) throw new Error("Clip no disponible");
        const image = await videoPoster(new Uint8Array(await source.data.arrayBuffer()),video.duration_ms);
        const result = await admin.from("video_posters").insert({video_id:key,webp:image});
        if (result.error && result.error.code !== "23505") throw result.error;
        return image;
      });
      const current = await session.from("profile_videos").select("id")
        .eq("profile_id",uid).eq("id",key).eq("status",video.status).maybeSingle();
      if (current.error || !current.data) return fail("Vídeo no disponible.",404);
      return new Response(new Uint8Array(Buffer.from(webp,"base64")),
        {headers:{...headers,"Content-Type":"image/webp"}});
    } catch { return fail("Miniatura no disponible.",503); }
  }
  const action = request.headers.get("x-nv-visibility");
  if (request.method === "PATCH" && action !== null) {
    if (!video) return fail("Vídeo no disponible.",404);
    let visible = false;
    if (action === "publish") {
      const row = await session.from("nv_professional_directory").select("username").eq("id",uid).maybeSingle();
      if (row.error) return fail("No se pudo consultar la visibilidad.",503);
      visible = Boolean(profilePath(row.data?.username ?? null));
      if (!visible) return fail("Guarda primero tu perfil como público y con un nombre de usuario.",409);
    }
    const status = visibilityChange(video.status,action,visible);
    if (!status) return fail("El vídeo ha cambiado. Recarga el perfil.",409);
    const result = await admin.from("profile_videos").update({status})
      .eq("profile_id",uid).eq("id",video.id).eq("status",video.status).select(fields).single();
    if (result.error || !result.data) return fail("No se confirmó el cambio. Recarga el perfil.",409);
    return reply({video:result.data});
  }
  const title = videoTitle(request.headers.get("x-nv-title"));
  if ((request.method === "POST" || request.method === "PATCH") && !title)
    return fail("Escribe un título de 1 a 100 caracteres.",400);
  if (request.method === "PATCH") {
    if (!video || !["private","published"].includes(video.status)) return fail("El vídeo ha cambiado. Recarga el perfil.",409);
    const changed = await admin.from("profile_videos").update({title})
      .eq("profile_id",uid).eq("id",video.id).eq("status",video.status).eq("title",video.title)
      .select(fields).single();
    if (changed.error || !changed.data) return fail("No se pudo actualizar el título. Recarga el perfil.",409);
    return reply({video:changed.data});
  }
  const store = admin.storage.from(bucket);
  if (request.method === "DELETE") {
    if (!video || id !== video.id) return fail("El vídeo ha cambiado. Actualiza la página.",409);
    if (video.status === "pending" && Date.now()-Date.parse(video.created_at)<600000)
      return fail("Si se interrumpió la subida, espera diez minutos desde la reserva para limpiarla.",409);
    const marked = await admin.from("profile_videos").update({status:"deleting"})
      .eq("profile_id",uid).eq("id",video.id).eq("status",video.status).select("id").single();
    if (marked.error || !marked.data) return fail("Actualiza el perfil antes de borrar.",409);
    const removed = await store.remove([path(video.id)]);
    if (removed.error) return fail("Borrado pendiente. Recarga y vuelve a intentarlo.",502);
    const cleared = await admin.from("profile_videos").delete().eq("profile_id",uid)
      .eq("id",video.id).eq("status","deleting").select("id").single();
    if (cleared.error) return fail("Falta liberar la reserva. Recarga y reintenta.",502);
    return reply({video:null});
  }
  if (request.method === "GET" && (!video || video.id !== id || !["private","published"].includes(video.status)))
    return fail("Vídeo no disponible.",404);
  const slot = nextSlot(videos);
  if (request.method === "POST" && !slot) return fail("Tienes cuatro vídeos o reservas. Libera un hueco primero.",409);
  const {data:config,error:configError} = await admin.storage.getBucket(bucket);
  if (configError || !config || config.public !== false || Number(config.file_size_limit) !== previewBytes ||
      config.allowed_mime_types?.length !== 1 || config.allowed_mime_types[0] !== "video/mp4")
    return fail("Revisa la configuración de nextvoice-videos.",503);

  if (request.method === "GET") {
    if (!video) return fail("Vídeo no disponible.",404);
    const file = await store.download(path(video.id));
    if (file.error || !file.data || file.data.size !== video.size_bytes) return fail("Error al recuperar el vídeo.",502);
    const current = await session.from("profile_videos").select("id").eq("profile_id",uid)
      .eq("id",video.id).eq("status",video.status).maybeSingle();
    if (current.error || !current.data) return fail("Vídeo no disponible.",404);
    return new Response(file.data,{headers:{...headers,"Content-Type":"video/mp4"}});
  }
  if (request.method !== "POST") return fail("Método no admitido.",405);
  if (request.headers.get("content-type") !== "video/mp4") return fail("Elige un MP4.",415);
  if (Number(request.headers.get("content-length")) > previewBytes) return fail("Máximo 20 MiB.",413);
  if (processing) return fail("Hay otro vídeo en proceso. Inténtalo en un momento.",429);
  processing = true;
  try {
    const bytes = await readClip(request);
    if (!bytes) return fail("Archivo vacío o superior a 20 MiB.",413);
    const clip = await prepareVideo(bytes,previewBytes);
    if (!clip) return fail("Comprueba el MP4. Usa H.264, audio AAC opcional, hasta 720p y 30 segundos.",422);
    if (request.signal.aborted) return fail("Subida cancelada.",408);
    const reserved = await admin.from("profile_videos").insert({profile_id:uid,slot,title,...clip.metadata}).select("id").single();
    if (reserved.error || !reserved.data) return fail("No se pudo reservar el vídeo. Actualiza tu perfil.",409);
    const key = reserved.data.id;
    const upload = await store.upload(path(key),clip.file,{contentType:"video/mp4",upsert:false,cacheControl:"0"});
    if (upload.error) return fail("Subida sin confirmar. Recarga para comprobar la reserva.",502);
    const saved = await admin.from("profile_videos").update({status:"private"})
      .eq("profile_id",uid).eq("id",key).eq("status","pending").select(fields).single();
    if (saved.error || !saved.data) return fail("No se pudo confirmar la subida. Recarga tu perfil.",502);
    return reply({video:saved.data},201);
  } finally { processing = false; }
}

async function route(request:Request) {
  try { return await handle(request); }
  catch { return fail("Error de vídeo. Recarga el perfil y revisa el servidor.",503); }
}
export { route as GET, route as POST, route as PATCH, route as DELETE };
