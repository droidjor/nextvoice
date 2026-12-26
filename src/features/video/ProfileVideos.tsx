import { useEffect, useRef, useState } from "react";
import type { VisibleClip } from "./visibility";
import VideoPoster from "./VideoPoster";

function Viewer({clip,close}:{clip:VisibleClip;close:()=>void}) {
  const player = useRef<HTMLVideoElement>(null);
  const [message,setMessage] = useState("Cargando vídeo…");
  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    const element = player.current;
    if (!element) return;
    const video = element;
    let url = "";
    async function read() {
      try {
        const response = await fetch("/api/ver-video",{signal,cache:"no-store",headers:{"x-nv-video":clip.id}});
        if (!response.ok || response.headers.get("content-type") !== "video/mp4") {
          if (!signal.aborted) setMessage(response.status === 401 ? "Inicia sesión de nuevo." : "Vídeo no disponible. Actualiza la ficha.");
          return;
        }
        const blob = await response.blob();
        if (signal.aborted) return;
        url = URL.createObjectURL(blob);
        video.src = url;
        video.hidden = false;
        setMessage("");
        try { await video.play(); }
        catch { if (!signal.aborted) setMessage("Pulsa reproducir para empezar."); }
      } catch {
        if (!signal.aborted) setMessage("No se pudo cargar el vídeo. Cierra y vuelve a intentarlo.");
      }
    }
    void read();
    return () => {
      controller.abort();
      video.pause();
      video.removeAttribute("src");
      video.load();
      if (url) URL.revokeObjectURL(url);
    };
  },[clip.id]);
  return <section className="nv-sheet mt-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h3 className="font-bold">{clip.title}</h3>
      <button className="nv-outline" type="button" onClick={close}>Cerrar vídeo</button>
    </div>
    <p role="status">{message}</p>
    <video hidden ref={player} controls playsInline aria-label={clip.title}
      onError={() => setMessage("Este navegador no puede reproducir el vídeo.")}
      className="mx-auto mt-3 max-h-[60svh] w-full rounded-xl bg-black" />
  </section>;
}

export default function ProfileVideos({videos}:{videos:VisibleClip[]}) {
  const [id,select] = useState("");
  const active = videos.find(v => v.id === id);
  return <>
    <div className="nv-clips" role="group" aria-label="Vídeos publicados">
      {videos.map(row => <button key={row.id} type="button" className="nv-clip"
        aria-pressed={row.id === id} onClick={() => select(row.id === id ? "" : row.id)}>
        <span className="nv-cover-frame">
          <VideoPoster id={row.id} />
          <span className="nv-clip-time">0:{String(Math.round(row.duration_ms/1000)).padStart(2,"0")}</span>
        </span>
        <span className="nv-clip-info">
          <small>{row.id === id ? "CERRAR" : "▶ VER VÍDEO"}</small>
          <strong>{row.title}</strong>
          <span>{row.width === row.height ? "Cuadrado" : row.height > row.width ? "Vertical" : "Horizontal"}</span>
        </span>
      </button>)}
    </div>
    {active && <Viewer key={active.id} clip={active} close={() => select("")} />}
  </>;
}
