import { useEffect, useRef, useState } from "react";
import VideoStudio from "@/features/studios/VideoStudio";
import VideoPoster from "./VideoPoster";
import { capacity, nextSlot } from "./library";
import { clipIssue, fileIssue } from "./preview";

type Clip = {
  id:string; slot:number; title:string; status:"private"|"published"|"pending"|"deleting";
  duration_ms:number; width:number; height:number; size_bytes:number;
};
const endpoint = "/api/mi-video";
const playerStyle = "mx-auto mt-5 block max-h-[60svh] w-full max-w-2xl rounded-2xl bg-black object-contain";

async function checked(response:Response) {
  if (response.ok) return response;
  const data = await response.json().catch(() => null);
  throw new Error(data?.error || "No se pudo completar la operación.");
}

export default function VideoPreview({profileId}:{profileId:string}) {
  const titleField=useRef<HTMLInputElement>(null);
  const active = useRef("");
  const input = useRef<HTMLInputElement>(null);
  const local = useRef<HTMLVideoElement>(null);
  const lock = useRef(false);
  const pending = useRef<AbortController | null>(null);
  const [url,setUrl] = useState("");
  const [details,setDetails] = useState("");
  const [error,setError] = useState("");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState("");
  const [file,setFile] = useState<File|null>(null);
  const [title,setTitle] = useState("");
  const [videos,setVideos] = useState<Clip[]|null>(null);
  const [chosen,setChosen] = useState("");
  const [editing,setEditing] = useState(false);
  const clip = videos?.find(item => item.id === chosen) ?? null;
  const free = videos ? nextSlot(videos) : null;

  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    async function read() {
      try {
        const response = await checked(await fetch(endpoint,{
          headers:{"x-nv-profile":profileId},cache:"no-store",signal,
        }));
        const data = await response.json();
        if (!Array.isArray(data.videos)) throw new Error();
        if (!signal.aborted) {
          setVideos(data.videos);
          setChosen(data.videos[0]?.id ?? "");
        }
      } catch {
        if (!signal.aborted) setError("No se pudo consultar tu vídeo. Recarga la página.");
      }
    }
    void read();
    function clean() {
      controller.abort();
      pending.current?.abort();
      if (active.current) URL.revokeObjectURL(active.current);
      active.current = "";
    }
    return clean;
  }, [profileId]);

  function select(next?:File) {
    if (active.current) URL.revokeObjectURL(active.current);
    const issue = next ? fileIssue(next.name,next.size) : "";
    active.current = next && !issue ? URL.createObjectURL(next) : "";
    setFile(next && !issue ? next : null);
    setUrl(active.current);
    setDetails("");
    setMessage("");
    setError(issue);
    if (!next) setTitle("");
  }

  function choose(id:string) {
    if (lock.current || chosen === id) return;
    if ((file || (editing && title !== clip?.title)) &&
        !window.confirm("¿Cambiar de vídeo sin guardar los cambios pendientes?")) return;
    select();
    setEditing(false);
    setChosen(id);
  }

  async function action(method:"GET"|"POST"|"PATCH"|"DELETE", visibility?:"publish"|"withdraw") {
    if (lock.current || (method === "POST" ? !file || !details || clip !== null : !clip)) return;
    if (method === "DELETE" && !window.confirm("¿Eliminar «"+clip?.title+"» de NextVoice? El original de tu dispositivo se conserva.")) return;
    if (visibility === "publish" && !window.confirm("¿Mostrar «"+clip?.title+"» en tu ficha a los usuarios con sesión? Confirma que tienes permiso para compartirlo.")) return;
    lock.current = true;
    const controller = new AbortController();
    pending.current = controller;
    const {signal} = controller;
    setError("");
    setMessage("");
    setBusy(visibility ? "Actualizando visibilidad…" : method === "PATCH" ? "Guardando título…" : method === "GET" ? "Recuperando tu vídeo…" : method === "POST" ? "Subiendo y procesando el vídeo…" : "Eliminando…");
    local.current?.pause();
    try {
      const headers = new Headers({"x-nv-profile":profileId});
      if (clip) headers.set("x-nv-video",clip.id);
      if (visibility) headers.set("x-nv-visibility",visibility);
      else if (method === "POST" || method === "PATCH") headers.set("x-nv-title",encodeURIComponent(title.trim()));
      if (method === "POST") headers.set("content-type","video/mp4");
      const response = await checked(await fetch(endpoint,{
        method,headers,cache:"no-store",signal,body:method === "POST" ? file : null,
      }));
      if (method === "GET") {
        const blob = await response.blob();
        if (signal.aborted) return;
        if (blob.type !== "video/mp4") throw new Error("Respuesta de vídeo incorrecta.");
        if (active.current) URL.revokeObjectURL(active.current);
        active.current = URL.createObjectURL(blob);
        setUrl(active.current);
      } else {
        const data = await response.json();
        if (signal.aborted) return;
        if (method === "PATCH") {
          setVideos(rows => (rows ?? []).map(row => row.id === data.video.id ? data.video : row));
          setEditing(false);
          setTitle("");
          setMessage(visibility === "publish" ? "Publicado en tu ficha." :
            visibility === "withdraw" ? "Retirado de la ficha. Conservas el vídeo." : "Título actualizado.");
        } else {
          const rest = (videos ?? []).filter(row => row.id !== clip?.id);
          const updated = method === "POST" ? [...rest,data.video as Clip].sort((a,b) => a.slot-b.slot) : rest;
          select();
          setVideos(updated);
          setChosen(data.video?.id ?? updated[0]?.id ?? "");
          setMessage(method === "POST" ? "Guardado en privado." : "Vídeo eliminado. Ya tienes un hueco libre.");
        }
      }
    } catch (e) {
      if (!signal.aborted) setError(e instanceof Error && !(e instanceof TypeError) ? e.message :
        "Conexión interrumpida. Recarga tu perfil para comprobar el estado.");
    } finally {
      lock.current = false;
      if (!signal.aborted) setBusy("");
    }
  }

  return <section className="nv-sheet my-6" aria-label="Mis vídeos">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold">Mis vídeos</h2>
      <span className="rounded-full border border-purple-300/25 bg-purple-400/10 px-3 py-1 text-xs text-purple-200">
        {videos ? videos.length+" de "+capacity+" · "+videos.filter(v => v.status === "published").length+" en ficha" : "Biblioteca"}
      </span>
    </div>
    <VideoStudio key={profileId} profileId={profileId} busy={!!busy} free={!!free} onClip={result=>{
      if(!free || lock.current) return false;
      if((file || (editing && title!==clip?.title)) &&
        !window.confirm("¿Reemplazar la edición pendiente por el recorte?")) return false;
      setChosen("");setEditing(false);setTitle("");select(result);
      requestAnimationFrame(()=>titleField.current?.focus());
      return true;
    }}/>
    {videos && videos.length > 0 && <div role="group" aria-label="Elegir vídeo"
      className="nv-clips">
      {videos.map(row => <button key={row.id} type="button" disabled={!!busy}
        className="nv-clip" aria-pressed={chosen === row.id} onClick={() => choose(row.id)}>
        <span className="nv-cover-frame">
          {["private","published"].includes(row.status) && <VideoPoster id={row.id} profileId={profileId} />}
          <span className="nv-clip-time">{Math.floor(row.duration_ms/60000)}:{String(Math.round(row.duration_ms/1000)%60).padStart(2,"0")}</span>
        </span>
        <span className="nv-clip-info">
          <small>VÍDEO 0{row.slot}</small>
          <strong>{row.title}</strong>
          <span className={row.status === "published" ? "!text-emerald-200" : ""}>{row.status === "published" ?
            "En ficha" : row.status === "private" ? "Solo tú" : row.status === "pending" ? "Pendiente" : "Borrando"}</span>
        </span>
        {chosen === row.id && <span className="nv-clip-check" aria-hidden="true">✓</span>}
      </button>)}
      {free && <button type="button" className="nv-outline" disabled={!!busy}
        aria-pressed={!chosen} onClick={() => choose("")}>+ Añadir vídeo</button>}
    </div>}
    {videos && !free && <p className="mt-3 text-sm text-purple-200">Biblioteca completa · 4 de 4</p>}
    {videos && free && !clip && <>
      <p className="mt-2 text-sm text-[var(--muted)]">Vista previa local. Solo se sube cuando pulsas Guardar vídeo privado.</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input ref={input} hidden type="file" accept=".mp4,video/mp4" onChange={event => {
          const chosen = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (chosen) select(chosen);
        }} />
        <button type="button" disabled={!!busy} className="nv-action" onClick={() => input.current?.click()}>
          {url ? "Cambiar vídeo" : "Elegir vídeo"}
        </button>
        {url && <button type="button" disabled={!!busy} className="nv-outline" onClick={() => select()}>Quitar vista previa</button>}
        <span className="text-sm text-[var(--muted)]">MP4 · H.264 · audio AAC opcional · 30 s · 720p · 20 MiB</span>
      </div>
    </>}
    {clip && <>
      <h3 className="mt-4 break-words text-lg font-semibold">{clip.title}</h3>
      {["private","published"].includes(clip.status) ? <p className="text-sm text-[var(--muted)]">
        {clip.width} × {clip.height} · {Math.round(clip.duration_ms/1000)} s · {(clip.size_bytes/1048576).toFixed(2)} MiB
      </p> : <p>{clip.status === "pending" ? "Subida pendiente. Recarga para comprobar si terminó. Si se interrumpió, puedes liberar la reserva a los diez minutos." : "Borrado pendiente."}</p>}
      {editing ? <form className="nv-fields mt-4 grid gap-3" onSubmit={event => {
        event.preventDefault();
        void action("PATCH");
      }}>
        <label>Título del vídeo
          <input value={title} onChange={event => setTitle(event.target.value)} disabled={!!busy} maxLength={100} />
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="nv-action" disabled={!!busy || !title.trim() || title.trim() === clip.title}>
            Guardar título
          </button>
          <button type="button" className="nv-outline" disabled={!!busy}
            onClick={() => {setEditing(false);setTitle("");setError("");}}>Cancelar</button>
        </div>
      </form> : <div className="mt-4 flex flex-wrap gap-3">
        {["private","published"].includes(clip.status) && !url && <button type="button" className="nv-action" disabled={!!busy}
          onClick={() => action("GET")}>Abrir vídeo guardado</button>}
        {["private","published"].includes(clip.status) && <button type="button" className="nv-outline" disabled={!!busy}
          onClick={() => {setTitle(clip.title);setEditing(true);setError("");setMessage("");}}>Editar título</button>}
        {["private","published"].includes(clip.status) &&
          <button type="button" className="nv-outline" disabled={!!busy}
            onClick={() => action("PATCH",clip.status === "private" ? "publish" : "withdraw")}>
            {clip.status === "private" ? "Publicar en mi ficha" : "Retirar de mi ficha"}
          </button>}
        <button type="button" disabled={!!busy} className="nv-outline" onClick={() => action("DELETE")}>
          {["private","published"].includes(clip.status) ? "Eliminar vídeo" : clip.status === "pending" ? "Liberar reserva" : "Reintentar borrado"}
        </button>
      </div>}
    </>}
    {url && <video ref={local} key={url} src={url} controls playsInline preload="metadata"
      aria-label={clip ? clip.title : "Vista previa del clip"} className={playerStyle}
      onLoadedMetadata={({currentTarget: video}) => {
        if (active.current !== url || clip) return;
        const { videoWidth: w, videoHeight: h, duration } = video;
        const issue = clipIssue(w,h,duration);
        if (issue) { select(); setError(issue); return; }
        setDetails([w === h ? "Cuadrado" : w < h ? "Vertical" : "Horizontal",
          w + " × " + h, duration.toLocaleString("es-ES",{maximumFractionDigits:2}) + " s"].join(" · "));
      }}
      onError={() => {
        if (active.current !== url) return;
        select();
        setEditing(false);
        setError("Este navegador no puede reproducir el archivo. Prueba con un MP4 H.264 y audio AAC.");
      }} />}
    {file && <div className="nv-fields mt-4 grid gap-3">
      <p className="text-center text-sm">{details || "Leyendo vídeo…"}</p>
      <label>Título del vídeo
        <input ref={titleField} placeholder="El Quinto Eco" value={title} disabled={!!busy} maxLength={100}
          onChange={event => setTitle(event.target.value)} />
      </label>
      <button type="button" className="nv-action justify-self-start" disabled={!!busy || !title.trim() || !details}
        onClick={() => action("POST")}>Guardar vídeo privado</button>
    </div>}
    <div role="status" className="mt-3 text-sm">
      {error ? <p className="text-rose-200">{error}</p> : busy || (!videos ? "Consultando tus vídeos…" : message)}
    </div>
  </section>;
}
