import { useEffect, useRef, useState } from "react";
import { clipIssue, fileIssue } from "./preview";

type Clip = {
  id:string; title:string; status:"private"|"pending"|"deleting";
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
  const [clip,setClip] = useState<Clip|null|undefined>(undefined);

  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    async function read() {
      try {
        const response = await checked(await fetch(endpoint,{
          headers:{"x-nv-profile":profileId},cache:"no-store",signal,
        }));
        const data = await response.json();
        if (!signal.aborted) setClip(data.video);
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

  async function action(method:"GET"|"POST"|"DELETE") {
    if (lock.current || (method === "POST" ? !file || !details || clip !== null : !clip)) return;
    if (method === "DELETE" && !window.confirm("¿Eliminar «"+clip?.title+"» de NextVoice? El original de tu dispositivo se conserva.")) return;
    lock.current = true;
    const controller = new AbortController();
    pending.current = controller;
    const {signal} = controller;
    setError("");
    setMessage("");
    setBusy(method === "GET" ? "Recuperando tu vídeo…" : method === "POST" ? "Subiendo y procesando el vídeo…" : "Eliminando…");
    local.current?.pause();
    try {
      const headers = new Headers({"x-nv-profile":profileId});
      if (clip) headers.set("x-nv-video",clip.id);
      if (method === "POST") {
        headers.set("x-nv-title",encodeURIComponent(title.trim()));
        headers.set("content-type","video/mp4");
      }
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
        select();
        setClip(data.video);
        setMessage(method === "POST" ? "Guardado en privado. Ya puedes abrir la copia guardada." : "Vídeo eliminado.");
      }
    } catch (e) {
      if (!signal.aborted) setError(e instanceof Error && !(e instanceof TypeError) ? e.message :
        "Conexión interrumpida. Recarga tu perfil para comprobar el estado.");
    } finally {
      lock.current = false;
      if (!signal.aborted) setBusy("");
    }
  }

  return <section className="nv-sheet my-6" aria-label="Mi vídeo privado">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-xl font-bold">Mi vídeo</h2>
      <span className="rounded-full border border-purple-300/25 bg-purple-400/10 px-3 py-1 text-xs text-purple-200">
        {clip ? "Privado · Solo tú" : "Piloto · 1 vídeo"}
      </span>
    </div>
    {clip === null && <>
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
      {clip.status === "private" ? <p className="text-sm text-[var(--muted)]">
        {clip.width} × {clip.height} · {Math.round(clip.duration_ms/1000)} s · {(clip.size_bytes/1048576).toFixed(2)} MiB
      </p> : <p>{clip.status === "pending" ? "Subida pendiente. Recarga para comprobar si terminó. Si se interrumpió, puedes liberar la reserva a los diez minutos." : "Borrado pendiente."}</p>}
      <div className="mt-4 flex flex-wrap gap-3">
        {clip.status === "private" && !url && <button type="button" className="nv-action" disabled={!!busy}
          onClick={() => action("GET")}>Abrir vídeo guardado</button>}
        <button type="button" disabled={!!busy} className="nv-outline" onClick={() => action("DELETE")}>
          {clip.status === "private" ? "Eliminar vídeo" : clip.status === "pending" ? "Liberar reserva" : "Reintentar borrado"}
        </button>
      </div>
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
        setError("Este navegador no puede reproducir el archivo. Prueba con un MP4 H.264 y audio AAC.");
      }} />}
    {file && <div className="nv-fields mt-4 grid gap-3">
      <p className="text-center text-sm">{details || "Leyendo vídeo…"}</p>
      <label>Título del vídeo
        <input placeholder="El Quinto Eco" value={title} disabled={!!busy} maxLength={100}
          onChange={event => setTitle(event.target.value)} />
      </label>
      <button type="button" className="nv-action justify-self-start" disabled={!!busy || !title.trim() || !details}
        onClick={() => action("POST")}>Guardar vídeo privado</button>
    </div>}
    <div role="status" className="mt-3 text-sm">
      {error ? <p className="text-rose-200">{error}</p> : busy || (clip === undefined ? "Consultando tu vídeo…" : message)}
    </div>
  </section>;
}
