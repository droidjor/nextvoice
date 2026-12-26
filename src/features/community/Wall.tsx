"use client";

import {useEffect,useRef,useState} from "react";
import {reasons} from "./review";
import type {WallItem as Take} from "./wallData";
import {collection,nextChoice,type Choice,type Summary} from "./reactions";
type WallItem=Take & Summary;

export default function Wall({viewer}:{viewer:string}) {
  const [items,setItems]=useState<WallItem[]|null>(null);
  const [clip,setClip]=useState<{id:string;url:string}|null>(null);
  const [reason,setReason]=useState("");
  const [note,setNote]=useState("");
  const [busy,setBusy]=useState(false);
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>{pending.current?.abort();},[]);
  useEffect(()=>()=>{if(clip) URL.revokeObjectURL(clip.url);},[clip]);

  async function run(row?:WallItem,report=false,pressed?:Choice) {
    if(pending.current) return;
    if(report && (!reason || !window.confirm("¿Enviar esta denuncia al equipo de moderación?"))) return;
    const controller=new AbortController();
    const {signal}=controller;
    pending.current=controller;
    setBusy(true);setNote("");
    if(!report && !pressed) {setClip(null);setReason("");}
    try {
      const headers=new Headers({"x-nv-profile":viewer});
      if(row) headers.set("x-nv-entry",row.id);
      if(report) headers.set("x-nv-reason",reason);
      if(pressed && row) headers.set("x-nv-reaction",nextChoice(row.selected,pressed));
      const res=await fetch("/api/muro-reto",{method:pressed?"PUT":report?"POST":"GET",headers,cache:"no-store",signal});
      if(signal.aborted) return;
      if(!res.ok) {
        setClip(null);setItems(null);
        return setNote(res.status===404?"Esta toma ya no está disponible. Vuelve a abrir el muro.":
          res.status===401 || res.status===403?"Revisa tu sesión y recarga la página.":"No se pudo completar la operación. Vuelve a abrir el muro.");
      }
      if(!row) {
        const data=await res.json();
        if(!signal.aborted) setItems(data.items);
      } else if(pressed) {
        const updated:WallItem=(await res.json()).items[0];
        if(signal.aborted) return;
        if(updated.id!==row.id) throw new Error();
        setItems(old=>old?.map(item=>item.id===row.id?updated:item) ?? null);
        setNote(updated.selected?"Reacción guardada.":"Reacción retirada.");
      } else if(report) {
        setItems(old=>old?.map(item=>item.id===row.id?{...item,reported:true}:item) ?? null);
        setNote("Denuncia registrada. El equipo podrá revisarla.");
      } else {
        const blob=await res.blob();
        if(!signal.aborted) setClip({id:row.id,url:URL.createObjectURL(blob)});
      }
    } catch {
      if(!signal.aborted) {setItems(null);setClip(null);setNote("Respuesta sin confirmar. Vuelve a abrir el muro.");}
    } finally {pending.current=null;if(!signal.aborted) setBusy(false);}
  }
  return <section className="nv-studios" aria-label="Muro del doblaje">
    <div className="nv-studio-head">
      <div><small>El Quinto Eco · Villano</small><h3>Muro del doblaje</h3></div>
      <div className="nv-actions">
        <button type="button" className="nv-action" disabled={busy} onClick={()=>run()}>{items?"Actualizar muro":"Ver participaciones"}</button>
        {items && <button type="button" className="nv-outline" disabled={busy}
          onClick={()=>{setClip(null);setItems(null);setNote("");}}>Cerrar muro</button>}
      </div>
    </div>
    <p role="status">{busy?"Cargando…":note || (items?.length===0?"Aún no hay tomas disponibles para ti.":
      "Descubre cómo interpreta cada voz la misma escena.")}</p>
    {items && <fieldset className="min-w-0" disabled={busy}>
      {items.map((item,index)=>{
        const video=item.kind==="video";
        const open=clip?.id===item.id;
        return <article key={item.id} className="mt-4 rounded-2xl border border-purple-300/25 bg-gradient-to-r from-purple-500/10 to-transparent p-5">
          <div className="nv-studio-head">
            <div className="min-w-0">
              <small>Toma {String(index+1).padStart(2,"0")} · {video?"Vídeo":"Audio"} · {(item.duration_ms/1000).toLocaleString("es-ES")} s</small>
              <h4 className="mt-1 text-lg font-bold [overflow-wrap:anywhere]">{item.alias?"@"+item.alias:"Participación anónima"}{item.mine?" · Tu toma":""}</h4>
            </div>
            <button type="button" className="nv-outline" aria-expanded={open}
              onClick={()=>open?setClip(null):run(item)}>{open?"Cerrar toma":video?"Ver vídeo":"Escuchar toma"}</button>
          </div>
          {clip && open && <>
            {video?<video controls playsInline src={clip.url} className="nv-cut-screen" aria-label="Vídeo del reto"/>:
              <audio controls src={clip.url} className="mt-4 w-full" aria-label="Audio del reto"/>}
            {!item.mine && (item.reported?<p>Denuncia registrada</p>:
              <details className="mt-4">
                <summary className="cursor-pointer text-sm text-purple-200">Denunciar esta toma</summary>
                <label className="nv-source">Motivo
                  <select className="max-w-full rounded-lg bg-[#160d22] p-3" value={reason} onChange={event=>setReason(event.target.value)}>
                    <option value="">Elige un motivo</option>
                    {Object.entries(reasons).map(([key,text])=><option value={key} key={key}>{text}</option>)}
                  </select>
                </label>
                <button type="button" className="nv-outline mt-3" disabled={!reason} onClick={()=>run(item,true)}>Enviar denuncia</button>
              </details>)}
          </>}
          <div className="nv-legacy" role="group" aria-label={"Reacciones de la toma "+(index+1)}>
            <span className="nv-legacy-title">Legado</span>
            {collection.map(([key,label])=>{
              const selected=item.selected===key;
              const content=<>
                <span aria-hidden="true" className="nv-legacy-icon" style={{backgroundImage:"url(/reacciones/"+key+".svg)"}}/>
                <span>{label}</span>
                <span className="nv-legacy-count">{item.counts[key]}</span>
              </>;
              return item.mine?<span className="nv-legacy-chip" key={key}>{content}</span>:
                <button key={key} type="button" className="nv-legacy-chip" aria-pressed={selected}
                  title={selected?"Quitar reacción":label} onClick={()=>run(item,false,key)}>{content}</button>;
            })}
          </div>
        </article>;
      })}
      {items.length===50 && <p>Se muestran las 50 tomas más recientes.</p>}
    </fieldset>}
  </section>;
}
