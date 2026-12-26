"use client";

import {useEffect,useRef,useState} from "react";
import {reasons,states,type ReviewRow,type Decision} from "./review";

const endpoint="/api/moderar-reto";

function Queue({viewer}:{viewer:string}) {
  const [filter,setFilter]=useState<ReviewRow["state"]>("pending");
  const [items,setItems]=useState<ReviewRow[]>([]);
  const [clip,setClip]=useState<{url:string;id:string}|null>(null);
  const [reason,setReason]=useState("");
  const [note,setNote]=useState("");
  const [busy,setBusy]=useState(false);
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>{pending.current?.abort();},[]);
  useEffect(()=>()=>{if(clip) URL.revokeObjectURL(clip.url);},[clip]);

  async function run(state:ReviewRow["state"],row?:ReviewRow,decision?:Decision) {
    if(pending.current) return;
    if(decision && !window.confirm("¿Confirmar la decisión? La toma quedará en estado «"+states[decision]+"».")) return;
    const controller=new AbortController();
    const {signal}=controller;
    pending.current=controller;
    setBusy(true);setNote("");setClip(null);setReason("");setFilter(state);
    if(!row) setItems([]);
    try {
      const headers=new Headers({"x-nv-profile":viewer,"x-nv-state":state});
      if(row) headers.set("x-nv-entry",row.id);
      if(decision) {
        headers.set("x-nv-decision",decision);
        if(decision!=="approved") headers.set("x-nv-reason",reason);
      }
      const result=await fetch(endpoint,{method:decision?"PATCH":"GET",headers,cache:"no-store",signal});
      if(signal.aborted) return;
      if(!result.ok) {
        setItems([]);
        return setNote(result.status===403 || result.status===401 ? "Sin acceso a moderación." :
          result.status===409 ? "El envío ha cambiado o se ha retirado. Actualiza la lista." : "No se pudo completar la operación. Actualiza la lista.");
      }
      if(!row) {
        const data=await result.json();
        if(signal.aborted) return;
        setItems(data.items);
        setNote(data.items.length ? "Envíos de otras cuentas · "+data.items.length+" (máximo 50)" : "No hay envíos de otras cuentas en esta lista.");
      } else if(decision) {
        setItems(old=>old.filter(item=>item.id!==row.id));
        setNote("Decisión registrada · "+states[decision]);
      } else {
        const blob=await result.blob();
        if(!signal.aborted) setClip({id:row.id,url:URL.createObjectURL(blob)});
      }
    } catch {if(!signal.aborted) setNote("Respuesta sin confirmar. Actualiza la lista.");}
    finally {pending.current=null;if(!signal.aborted) setBusy(false);}
  }
  return <fieldset disabled={busy} className="min-w-0">
    <p>El Quinto Eco · Las tomas aprobadas aparecen en el muro. Las denuncias requieren revisión manual. Elige una lista y abre la toma antes de decidir.</p>
    <div className="nv-actions">
      <button type="button" className="nv-outline" onClick={()=>run("pending")}>Ver pendientes</button>
      <button type="button" className="nv-outline" onClick={()=>run("approved")}>Ver aprobadas</button>
    </div>
    <p role="status">{busy?"Procesando…":note}</p>
    {items.map(row=><article key={row.id} className="mt-4 rounded-xl border border-purple-300/25 p-4">
      <strong>{states[row.state]} · {row.kind==="audio"?"MP3":"MP4"} · {(row.duration_ms/1000).toLocaleString("es-ES")} s</strong>
      <p>{new Date(row.submitted_at).toLocaleString("es-ES")} · {row.id.slice(0,8)}</p>
      {row.reports && row.reports.length>0 && <p className="mt-2 rounded-lg bg-amber-400/10 p-3">
        Denuncias · {row.reports.length} · {Array.from(new Set(row.reports)).map(code=>reasons[code]).join(" · ")}
      </p>}
      {clip?.id===row.id ? <>
        {row.kind==="audio" ? <audio controls className="mt-3 w-full" src={clip.url}/> :
          <video className="nv-cut-screen" controls playsInline src={clip.url}/>}
        <label className="nv-source">Motivo para rechazar u ocultar
          <select value={reason} onChange={event=>setReason(event.target.value)} className="rounded-lg bg-[#160d22] p-3">
            <option value="">Elige un motivo</option>
            {Object.entries(reasons).map(([code,text])=><option key={code} value={code}>{text}</option>)}
          </select>
        </label>
        <div className="nv-actions">
          {filter==="pending" && <button type="button" className="nv-action" disabled={!!reason} onClick={()=>run(filter,row,"approved")}>Aprobar</button>}
          <button type="button" className="nv-outline" disabled={!reason} onClick={()=>run(filter,row,filter==="pending"?"rejected":"hidden")}>{filter==="pending"?"Rechazar":"Ocultar"}</button>
          <button type="button" className="nv-outline" onClick={()=>setClip(null)}>Cerrar toma</button>
        </div>
      </> : <button type="button" className="nv-outline mt-3" onClick={()=>run(filter,row)}>Abrir toma</button>}
    </article>)}
  </fieldset>;
}

export default function ReviewPanel({viewer}:{viewer:string}) {
  const [open,setOpen]=useState(false);
  return <section className="nv-studios">
    <div className="nv-studio-head">
      <div><small>Comunidad</small><h3>Moderación de retos</h3></div>
      <button type="button" className="nv-outline" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?"Cerrar bandeja":"Abrir bandeja"}</button>
    </div>
    {open && <Queue viewer={viewer}/>}
  </section>;
}
