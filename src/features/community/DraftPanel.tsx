import {useEffect,useRef,useState} from "react";
import {states,reasons} from "./review";
import {signatureLabel,type Entry,type Signature} from "./submission";
import type {Draft} from "./draft";

const endpoint="/api/mi-participacion";
type Take={file:File;kind:"audio"|"video";seconds:number};
type Props={viewer:string;takes:readonly (Take|null)[]};

function issue(status:number) {
  switch(status) {
    case 400: return "Revisa la firma y los permisos. Actualiza si has cambiado de usuario.";
    case 401: case 403: return "La sesión ha cambiado. Vuelve a entrar.";
    case 409: return "La participación ha cambiado. Actualiza antes de continuar.";
    case 413: return "Revisa el tamaño del archivo. MP3 hasta 3 MiB o MP4 hasta 20 MiB.";
    case 422: return "Revisa el archivo. Máximo 30 s, MP3 o MP4 H.264 a 720p con audio AAC opcional.";
    case 429: return "Hay una conversión en curso. Inténtalo en un momento.";
    default: return "No se pudo confirmar la operación. Actualiza para comprobar tu borrador.";
  }
}

export default function DraftPanel({viewer,takes}:Props) {
  const [draft,setDraft]=useState<Draft|null|undefined>(undefined);
  const [entry,setEntry]=useState<Entry|null>(null);
  const [alias,setAlias]=useState<string|null>(null);
  const [signature,setSignature]=useState<Signature|null>(null);
  const [rights,setRights]=useState(false);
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
        if(!signal.aborted) {setDraft(data.draft);setEntry(data.entry);setAlias(data.alias);}
      } catch {
        if(!signal.aborted) setNote("Borrador no disponible. Puedes seguir ensayando.");
      }
    }
    void load();
    return ()=>{controller.abort();pending.current?.abort();};
  },[viewer]);

  async function action(mode:"refresh"|"play"|"save"|"delete"|"submit"|"withdraw",slot=0) {
    if(pending.current) return;
    if(mode==="submit" && (!draft || entry || !signature || !rights || !url)) return;
    if(mode==="withdraw" && (!entry || !window.confirm("¿Retirar el envío? La toma se conservará como borrador privado."))) return;
    const take=takes[slot];
    if(mode==="save" && (!take?.seconds || draft===undefined)) return;
    if(mode==="save" && draft && !window.confirm("¿Sustituir tu borrador privado por la toma "+(slot===0?"A":"B")+"?")) return;
    if(mode==="delete" && !window.confirm("¿Eliminar el borrador privado de El Quinto Eco? Las tomas locales se conservan.")) return;
    const controller=new AbortController();
    pending.current=controller;
    const {signal}=controller;
    const changing=mode==="submit" || mode==="withdraw";
    setBusy(changing ? "Actualizando participación…" : mode==="save" ? "Guardando en privado…" : mode==="delete" ? "Eliminando…" : "Consultando…");
    setNote("");setUrl("");setSignature(null);setRights(false);
    try {
      const headers=new Headers({"x-nv-profile":viewer});
      if(mode!=="refresh") headers.set("x-nv-revision",draft?.revision ?? "new");
      if(changing) headers.set("x-nv-intent",mode);
      if(mode==="withdraw" && entry) headers.set("x-nv-entry",entry.id);
      if(mode==="submit" && signature && rights) {
        headers.set("x-nv-signature",signature);
        headers.set("x-nv-rights","yes");
        if(signature==="username" && alias) headers.set("x-nv-alias",encodeURIComponent(alias));
      }
      if(mode==="save" && take) {
        headers.set("Content-Type",take.kind==="audio"?"audio/mpeg":"video/mp4");
        headers.set("x-nv-bytes",String(take.file.size));
      }
      const response=await fetch(endpoint,{headers,signal,cache:"no-store",
        method:changing?"PATCH":mode==="save"?"POST":mode==="delete"?"DELETE":"GET",body:mode==="save"?take?.file:undefined});
      if(signal.aborted) return;
      if(!response.ok) {
        if(response.status===409) {setDraft(undefined);setEntry(null);}
        return setNote(issue(response.status));
      }
      if(mode==="play") {
        const blob=await response.blob();
        if(!signal.aborted) setUrl(URL.createObjectURL(blob));
        return;
      }
      const data=await response.json();
      if(signal.aborted) return;
      setDraft(data.draft);setEntry(data.entry);setAlias(data.alias);
      if(mode==="submit") return setNote("Enviada a revisión. Todavía no aparece en el muro.");
      if(mode==="withdraw") return setNote("Envío retirado. Tu borrador vuelve a estar disponible.");
      if(data.cleanup===false) return setNote("Se actualizó el borrador, pero queda un archivo anterior pendiente de eliminar del almacenamiento.");
      setNote(mode==="save"?"Toma "+(slot===0?"A":"B")+" guardada en privado.":mode==="delete"?"Borrador eliminado.":"Borrador actualizado.");
    } catch {if(!signal.aborted) setNote(issue(503));}
    finally {pending.current=null;if(!signal.aborted) setBusy("");}
  }

  return <section className="nv-studios" aria-label="Mi participación">
    <div className="nv-studio-head">
      <div><small>El Quinto Eco · {entry ? states[entry.state] : "Solo tú"}</small><h3>Mi participación</h3></div>
      <button type="button" className="nv-outline" disabled={!!busy || (draft===undefined && !note)}
        onClick={()=>action("refresh")}>Actualizar</button>
    </div>
    <p>{draft ? (entry ? "Envío · " : "Borrador privado · ")+(draft.kind==="audio"?"MP3":"MP4")+" · "+(draft.duration_ms/1000).toLocaleString("es-ES")+" s"
      : draft===null ? "Todavía no tienes un borrador de este reto." : note ? "" : "Consultando borrador…"}</p>
    {entry?.review_reason && <p>Motivo · {reasons[entry.review_reason]}</p>}
    {entry?.state==="approved" && <p>Aprobada para el muro del doblaje. Puedes retirar tu envío cuando quieras.</p>}
    {entry ? <p>Firma elegida · {signatureLabel(entry.signature,entry.alias_snapshot)}. Retira el envío para editarlo o cambiar la firma.</p> :
    <p>Al guardar, subes una sola toma a tu cuenta. Se conserva al cerrar el ensayo, sin publicar ni ocupar plazas del perfil.</p>}
    <div className="nv-actions">
      {!entry && takes.map((take,index)=>take && take.seconds>0 &&
        <button type="button" className="nv-action" key={index} disabled={!!busy || draft===undefined}
          onClick={()=>action("save",index)}>{draft ? "Sustituir por " : "Guardar "}toma {index===0?"A":"B"}</button>)}
      {draft && <>
        <button type="button" className="nv-outline" disabled={!!busy} onClick={()=>{if(url){setUrl("");setSignature(null);setRights(false);}else void action("play");}}>
          {url?"Cerrar reproducción":entry?"Abrir envío":"Abrir borrador"}</button>
        {entry ? <button type="button" className="nv-outline" disabled={!!busy} onClick={()=>action("withdraw")}>Retirar envío</button>
          : <button type="button" className="nv-outline" disabled={!!busy} onClick={()=>action("delete")}>Eliminar borrador</button>}
      </>}
    </div>
    {url && (draft?.kind==="video" ? <video className="nv-cut-screen" controls playsInline src={url} aria-label="Vídeo privado"/> :
      <audio className="w-full mt-4" controls src={url} aria-label="Audio privado"/>)}
    {draft && !entry && !url && !busy && <p className="mt-3">Abre el borrador para revisar tu toma y elegir cómo firmarla.</p>}
    {url && draft && !entry && <fieldset className="mt-5 grid min-w-0 gap-3" disabled={!!busy}>
      <legend className="mb-3 font-bold">¿Cómo quieres aparecer en el reto?</legend>
      <p>Si se aprueba, los miembros con sesión podrán reproducir tu toma. El equipo de moderación podrá identificar tu cuenta.</p>
      <div className="nv-actions">
        <button type="button" className={signature==="anonymous"?"nv-action":"nv-outline"}
          aria-pressed={signature==="anonymous"} onClick={()=>{setSignature("anonymous");setRights(false);}}>Sin mostrar mi usuario</button>
        {alias && <button type="button" className={signature==="username"?"nv-action":"nv-outline"}
          aria-pressed={signature==="username"} onClick={()=>{setSignature("username");setRights(false);}}>Con mi usuario</button>}
      </div>
      {signature && <>
        <strong className="rounded-xl border border-purple-300/30 p-4">El Quinto Eco · {signatureLabel(signature,alias)}</strong>
        <p>{signature==="anonymous" ? "Tu voz o tu imagen podrían identificarte aunque se oculte tu usuario."
          : "Se mostrará tu alias aunque tu perfil sea privado. La visibilidad de tu ficha se mantiene."}</p>
        <label className="flex items-start gap-3">
          <input type="checkbox" className="mt-1 size-5 shrink-0" checked={rights} onChange={event=>setRights(event.target.checked)}/>
          Confirmo que puedo compartir este material y autorizo su publicación con la firma elegida si se aprueba.
        </label>
        <button className="nv-action justify-self-start" type="button" disabled={!rights} onClick={()=>action("submit")}>Enviar a revisión</button>
      </>}
    </fieldset>}
    <p role="status">{busy || note}</p>
  </section>;
}
