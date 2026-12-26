import {useEffect,useRef,useState} from "react";
import type {Draft} from "./draft";

const endpoint="/api/mi-participacion";
type Take={file:File;kind:"audio"|"video";seconds:number};
type Props={viewer:string;takes:readonly (Take|null)[]};

function issue(status:number) {
  switch(status) {
    case 401: case 403: return "La sesión ha cambiado. Vuelve a entrar.";
    case 409: return "El borrador cambió en otra pestaña. Actualiza antes de continuar.";
    case 413: return "Revisa el tamaño del archivo. MP3 hasta 3 MiB o MP4 hasta 20 MiB.";
    case 422: return "Revisa el archivo. Máximo 30 s, MP3 o MP4 H.264 a 720p con audio AAC opcional.";
    case 429: return "Hay una conversión en curso. Inténtalo en un momento.";
    default: return "No se pudo confirmar la operación. Actualiza para comprobar tu borrador.";
  }
}

export default function DraftPanel({viewer,takes}:Props) {
  const [draft,setDraft]=useState<Draft|null|undefined>(undefined);
  const [busy,setBusy]=useState("");
  const [note,setNote]=useState("");
  const [url,setUrl]=useState("");
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>{if(url) URL.revokeObjectURL(url);},[url]);
  useEffect(()=>{
    const controller=new AbortController();
    const {signal}=controller;
    async function load() {
      try {
        const response=await fetch(endpoint,{headers:{"x-nv-profile":viewer},cache:"no-store",signal});
        if(!response.ok) throw new Error();
        const data=await response.json();
        if(!signal.aborted) setDraft(data.draft);
      } catch {
        if(!signal.aborted) setNote("Borrador no disponible. Puedes seguir ensayando.");
      }
    }
    void load();
    return ()=>{controller.abort();pending.current?.abort();};
  },[viewer]);

  async function action(mode:"refresh"|"play"|"save"|"delete",slot=0) {
    if(pending.current) return;
    const take=takes[slot];
    if(mode==="save" && (!take?.seconds || draft===undefined)) return;
    if(mode==="save" && draft && !window.confirm("¿Sustituir tu borrador privado por la toma "+(slot===0?"A":"B")+"?")) return;
    if(mode==="delete" && !window.confirm("¿Eliminar el borrador privado de El Quinto Eco? Las tomas locales se conservan.")) return;
    const controller=new AbortController();
    pending.current=controller;
    const {signal}=controller;
    setBusy(mode==="save" ? "Guardando en privado…" : mode==="delete" ? "Eliminando…" : "Consultando…");
    setNote("");setUrl("");
    try {
      const headers=new Headers({"x-nv-profile":viewer});
      if(mode!=="refresh") headers.set("x-nv-revision",draft?.revision ?? "new");
      if(mode==="save" && take) {
        headers.set("Content-Type",take.kind==="audio"?"audio/mpeg":"video/mp4");
        headers.set("x-nv-bytes",String(take.file.size));
      }
      const response=await fetch(endpoint,{headers,signal,cache:"no-store",
        method:mode==="save"?"POST":mode==="delete"?"DELETE":"GET",body:mode==="save"?take?.file:undefined});
      if(signal.aborted) return;
      if(!response.ok) {
        if(response.status===409) setDraft(undefined);
        return setNote(issue(response.status));
      }
      if(mode==="play") {
        const blob=await response.blob();
        if(!signal.aborted) setUrl(URL.createObjectURL(blob));
        return;
      }
      const data=await response.json();
      if(signal.aborted) return;
      setDraft(data.draft);
      if(data.cleanup===false) return setNote("Se actualizó el borrador, pero queda un archivo anterior pendiente de eliminar del almacenamiento.");
      setNote(mode==="save"?"Toma "+(slot===0?"A":"B")+" guardada en privado.":mode==="delete"?"Borrador eliminado.":"Borrador actualizado.");
    } catch {if(!signal.aborted) setNote(issue(503));}
    finally {pending.current=null;if(!signal.aborted) setBusy("");}
  }

  return <section className="nv-studios" aria-label="Mi participación privada">
    <div className="nv-studio-head">
      <div><small>El Quinto Eco · Solo tú</small><h3>Mi participación</h3></div>
      <button type="button" className="nv-outline" disabled={!!busy || (draft===undefined && !note)}
        onClick={()=>action("refresh")}>Actualizar</button>
    </div>
    <p>{draft ? "Borrador privado · "+(draft.kind==="audio"?"MP3":"MP4")+" · "+(draft.duration_ms/1000).toLocaleString("es-ES")+" s"
      : draft===null ? "Todavía no tienes un borrador de este reto." : note ? "" : "Consultando borrador…"}</p>
    <p>Al guardar, subes una sola toma a tu cuenta. Se conserva al cerrar el ensayo, sin publicar ni ocupar plazas del perfil.</p>
    <div className="nv-actions">
      {takes.map((take,index)=>take && take.seconds>0 &&
        <button type="button" className="nv-action" key={index} disabled={!!busy || draft===undefined}
          onClick={()=>action("save",index)}>{draft ? "Sustituir por " : "Guardar "}toma {index===0?"A":"B"}</button>)}
      {draft && <>
        <button type="button" className="nv-outline" disabled={!!busy} onClick={()=>url?setUrl(""):action("play")}>
          {url?"Cerrar reproducción":"Abrir borrador"}</button>
        <button type="button" className="nv-outline" disabled={!!busy} onClick={()=>action("delete")}>Eliminar borrador</button>
      </>}
    </div>
    {url && (draft?.kind==="video" ? <video className="nv-cut-screen" controls playsInline src={url} aria-label="Vídeo privado"/> :
      <audio className="w-full mt-4" controls src={url} aria-label="Audio privado"/>)}
    <p role="status">{busy || note}</p>
  </section>;
}
