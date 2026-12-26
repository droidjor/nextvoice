"use client";

import { createContext, useContext, type ReactNode, useEffect, useRef, useState } from "react";
import DraftPanel from "./DraftPanel";
import Scene from "./Scene";
import { villainLines } from "./challenge";
import Icon from "@/components/ui/Icon";
import { pauseOthers } from "@/features/audio/pilot";
import { inspectTake, fits, clock, replaceTake } from "./rehearsal";

type Clip = {file:File;url:string;name:string;kind:"audio"|"video";seconds:number};
type Slot = 0|1;
const slots = [0,1] as const;
const letters = ["A","B"] as const;

type Session = {
  takes:[Clip|null,Clip|null];
  feedback:[string,string];
  favorite:Slot|null;
};

const empty:Session = {takes:[null,null],feedback:["",""],favorite:null};

function useReleaseTake(url:string|undefined) {
  useEffect(()=>{
    if (!url) return;
    return ()=>URL.revokeObjectURL(url);
  },[url]);
}

const Assignment=createContext<((slot:Slot,file:File,button:HTMLButtonElement)=>void)|null>(null);

export function TakeButtons({file}:{file:File}) {
  const assign=useContext(Assignment);
  if(!assign) return null;
  return <>{slots.map(slot=><button type="button" className="nv-outline" key={slot}
    onClick={event=>assign(slot,file,event.currentTarget)}>Usar como toma {letters[slot]}</button>)}</>;
}

export default function Rehearsal({children,viewer}:{children?:ReactNode;viewer?:string}) {
  const studio=children!=null;
  const back=useRef<HTMLButtonElement|null>(null);
  const panel=useRef<HTMLElement>(null);
  const [open,toggle] = useState(false);
  const [{takes,feedback,favorite},setSession] = useState<Session>(empty);
  const trigger = useRef<HTMLButtonElement>(null);
  useReleaseTake(takes[0]?.url);
  useReleaseTake(takes[1]?.url);

  function choose(value:Slot|null) {
    setSession(old=>({...old,favorite:value}));
  }

  function update(slot:Slot,file?:File) {
    const kind = file && inspectTake(file.name,file.size);
    if (file && !kind) {
      setSession(old=>({...old,feedback:replaceTake(old.feedback,slot,
        "Elige un MP3 de hasta 3 MiB o un MP4 de hasta 20 MiB.")}));
      return;
    }
    const clip:Clip|null = file && kind
      ? {file,kind,url:URL.createObjectURL(file),name:file.name,seconds:0} : null;
    setSession(old=>({
      takes:replaceTake(old.takes,slot,clip),
      feedback:replaceTake(old.feedback,slot,""),
      favorite:null
    }));
  }

  function loaded(slot:Slot,url:string,seconds:number|null) {
    setSession(old=>{
      const current = old.takes[slot];
      // Un evento tardío de la toma anterior no puede sustituir la nueva.
      if (!current || current.url!==url) return old;
      if (seconds!==null && fits(seconds)) {
        return {...old,takes:replaceTake<Clip|null>(old.takes,slot,{...current,seconds})};
      }
      const message = seconds===null ? "El navegador no puede reproducir este archivo."
        : "La duración debe ser de hasta 30 segundos.";
      return {takes:replaceTake<Clip|null>(old.takes,slot,null),
        feedback:replaceTake(old.feedback,slot,message),favorite:null};
    });
  }

  function assign(slot:Slot,file:File,button:HTMLButtonElement) {
    if(takes[slot] && !window.confirm("¿Sustituir la toma "+letters[slot]+" del ensayo?")) return;
    back.current=button;
    document.querySelectorAll<HTMLMediaElement>("audio,video").forEach(player=>player.pause());
    update(slot,file);
    toggle(true);
    requestAnimationFrame(()=>{
      panel.current?.focus({preventScroll:true});
      panel.current?.scrollIntoView({block:"start"});
    });
  }

  function returnToCut() {
    const target=back.current;
    if(target?.isConnected) target.focus();
    else trigger.current?.focus();
  }

  function close() {
    setSession(empty);
    toggle(false);
    returnToCut();
    back.current=null;
  }

  return <>
    {studio ? <>
      <Assignment.Provider value={assign}>{children}</Assignment.Provider>
      <button ref={trigger} type="button" className="nv-outline mt-4" aria-expanded={open}
        aria-controls="nv-rehearsal" onClick={()=>open ? panel.current?.focus() : toggle(true)}>
        <Icon name="sound" />{open ? "Ir a mis tomas" : "Comparar tomas A y B"}
      </button>
    </> :
    <section className="nv-cover nv-challenge">
      <div className="nv-copy">
        <span className="nv-eyebrow"><Icon name="cup" /> Reto 01 · Doblaje · 14 s</span>
        <h2>El Quinto Eco</h2>
        <p>Un villano, cinco pitidos y dos formas de decir la última frase.</p>
        <button ref={trigger} type="button" className="nv-action mt-5" aria-expanded={open}
          aria-controls="nv-rehearsal" onClick={()=>open ? close() : toggle(true)}>
          <Icon name="mic" />{open ? "Cerrar ensayo" : "Ensayar el reto"}
        </button>
        <details>
          <summary>Ver el guion</summary>
          <blockquote>«{villainLines.map(cue=>cue.line).join(" ")}»</blockquote>
        </details>
      </div>
    </section>}
    <section id="nv-rehearsal" ref={panel} tabIndex={-1} hidden={!open} className="nv-sheet mt-5 scroll-mt-24"
      aria-label={studio ? "Comparar tomas en Studios" : "Ensayo del villano"}
      onPlayCapture={event=>{
        if (event.target instanceof HTMLMediaElement)
          pauseOthers(event.target,(studio ? document : event.currentTarget).querySelectorAll<HTMLMediaElement>("video,audio"));
      }}>
      {open && <>
        {!studio && <Scene />}
        <h2><Icon name="sound" />Compara tus tomas</h2>
        {studio && <p>Ensayo local de Studios · Puedes cerrar el cortador y conservar aquí tus tomas mientras sigas en esta página.</p>}
        <p>Elige grabaciones de hasta 30 segundos. Se reproducen en este dispositivo. Solo se conserva lo que guardes expresamente.</p>
        <div className="nv-takes">
          {slots.map(slot=>{
            const clip = takes[slot];
            const label = "Toma "+letters[slot];
            const media = clip && {
              src:clip.url, controls:clip.seconds>0, preload:"metadata", "aria-label":label,
              onLoadedMetadata:(event:{currentTarget:HTMLMediaElement})=>
                loaded(slot,clip.url,event.currentTarget.duration),
              onError:()=>loaded(slot,clip.url,null)
            };
            return <article key={slot} className={favorite===slot ? "nv-chosen" : ""}>
              <h3>{label} {favorite===slot && <span>★ Elegida</span>}</h3>
              {!studio && <p>{slot===0 ? "Dilo con calma, como si ya hubieras ganado." : "Baja la voz en «cuenta atrás». Haz que se acerquen para escucharte."}</p>}
              {clip && media && <>
                <strong>{clip.name} · {clip.seconds ? clock(clip.seconds) : "Leyendo…"}</strong>
                {clip.kind==="video" ? <video key={clip.url} playsInline {...media} /> : <audio key={clip.url} {...media} />}
              </>}
              <label>{clip ? "Cambiar" : "Elegir"} {label.toLowerCase()}
                <input type="file" accept=".mp3,.mp4" onChange={event=>{
                  const file=event.target.files?.[0];
                  event.target.value="";
                  if (file) update(slot,file);
                }} />
              </label>
              <div role="status">{feedback[slot]}</div>
              {clip && <div className="nv-actions">
                {studio && clip.seconds>0 && <a className="nv-outline" href={clip.url} download={"NextVoice-toma-"+letters[slot]+(clip.kind==="video" ? ".mp4" : ".mp3")}>Descargar {letters[slot]}</a>}
                {clip.seconds>0 && <button className="nv-outline" type="button" aria-pressed={favorite===slot}
                  onClick={()=>choose(favorite===slot ? null : slot)}>Me quedo con {letters[slot]}</button>}
                <button className="nv-outline" type="button" onClick={()=>update(slot)}>Quitar {letters[slot]}</button>
              </div>}
            </article>;
          })}
        </div>
        <p role="status">{favorite===null ? "MP3 hasta 3 MiB · MP4 hasta 20 MiB" : "Has elegido la toma "+letters[favorite]+". Solo tú ves esta elección."}</p>
        {!studio && viewer && <DraftPanel viewer={viewer} takes={takes}/>}
        {studio && <button type="button" className="nv-outline mt-4 mr-3" onClick={returnToCut}>Volver sin vaciar</button>}
        <button type="button" className="nv-outline mt-4" onClick={close}>Cerrar y vaciar tomas locales</button>
      </>}
    </section>
  </>;
}
