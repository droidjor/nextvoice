import { TakeButtons } from "@/features/community/Rehearsal";
import { useEffect, useRef, useState } from "react";
import { fileIssue } from "@/features/video/preview";
import { maxMs, parseSeconds, seconds, validRange } from "./trim";

type Props={profileId:string; busy:boolean; free:boolean; onClip:(file:File)=>boolean};
type Media={file:File; url:string};

function pauseOthers(except:HTMLVideoElement) {
  document.querySelectorAll<HTMLMediaElement>("audio,video").forEach(el=>{
    if(el!==except) el.pause();
  });
}

export default function VideoStudio(props:Props) {
  const [open,setOpen]=useState(false);
  return <section className="nv-studios">
    <div className="nv-studio-head">
      <div><small>NextVoice Studios</small><h3>Recortar vídeo</h3></div>
      <button type="button" className="nv-outline" aria-expanded={open}
        onClick={()=>setOpen(!open)}>{open ? "Cerrar y descartar" : "Abrir cortador"}</button>
    </div>
    {open && <Editor {...props} close={()=>setOpen(false)}/>}
  </section>;
}

function Editor({profileId,busy,free,onClip,close}:Props & {close:()=>void}) {
  const video=useRef<HTMLVideoElement>(null);
  const marker=useRef<HTMLSpanElement>(null);
  const job=useRef<AbortController|null>(null);
  const [source,setSource]=useState<Media|null>(null);
  const [output,setOutput]=useState<Media|null>(null);
  const [total,setTotal]=useState(0);
  const [from,setFrom]=useState("0,000");
  const [to,setTo]=useState("0,000");
  const [playing,setPlaying]=useState(false);
  const [working,setWorking]=useState(false);
  const [note,setNote]=useState("");
  const start=parseSeconds(from),end=parseSeconds(to);
  const valid=validRange(start,end,total);
  const a=Number.isFinite(start) ? Math.min(start,total) : 0;
  const b=Number.isFinite(end) ? Math.min(end,total) : total;
  useEffect(()=>()=>{if(source) URL.revokeObjectURL(source.url);},[source]);
  useEffect(()=>()=>{if(output) URL.revokeObjectURL(output.url);},[output]);
  useEffect(()=>()=>{job.current?.abort();},[]);
  useEffect(()=>{
    if(!playing) return;
    const player=video.current, cursor=marker.current;
    if(!player || !cursor) return;
    let frame=0;
    const tick=()=>{
      const ms=player.currentTime*1000;
      cursor.style.left=Math.max(start,Math.min(end,ms))*100/total+"%";
      if(ms>=end) player.pause();
      else if(!player.paused) frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[playing,start,end,total]);

  function change(left:string,right:string,seek:number) {
    const player=video.current;
    if(player) {
      player.pause();
      if(Number.isFinite(seek) && seek<=total) player.currentTime=seek/1000;
    }
    setPlaying(false);setFrom(left);setTo(right);setOutput(null);setNote("");
  }
  function pick(file:File) {
    const issue=fileIssue(file.name,file.size);
    if(issue) return setNote(issue);
    video.current?.pause();
    setPlaying(false);setTotal(0);setOutput(null);setNote("Leyendo vídeo…");
    setSource({file,url:URL.createObjectURL(file)});
  }
  function preview() {
    const player=video.current;
    if(!player || !valid) return;
    if(!player.paused) return player.pause();
    pauseOthers(player);
    player.currentTime=start/1000;
    void player.play().catch(error=>{
      if(error.name!=="AbortError") setNote("No se pudo reproducir la selección.");
    });
  }
  async function convert() {
    if(!source || !valid || job.current) return;
    video.current?.pause();
    const controller=new AbortController();
    job.current=controller;
    setWorking(true);setNote("Creando MP4…");
    const timer=setTimeout(()=>controller.abort(),105000);
    try {
      const response=await fetch("/api/recortar-video",{method:"POST",body:source.file,
        signal:controller.signal,headers:{"Content-Type":"video/mp4","x-nv-profile":profileId,
          "x-nv-at-end":end===total ? "1" : "0","x-nv-start":String(start),"x-nv-end":String(end),"x-nv-bytes":String(source.file.size)}});
      if(response.status===401 || response.status===403) return setNote("Comprueba tu sesión profesional.");
      if(response.status===429) return setNote("Hay otra conversión en curso. Inténtalo en unos segundos.");
      if(response.status===422) {
        switch(response.headers.get("x-nv-issue")) {
          case "interval": return setNote("El intervalo queda fuera del vídeo leído por el servidor. Adelanta el final o el inicio.");
          case "source": return setNote("No se pudo validar el original. Usa MP4 H.264, hasta 720p y 3 minutos, con audio AAC opcional mono o estéreo.");
          case "encode": return setNote("El original pasó la revisión, pero FFmpeg no pudo convertir ese tramo. Prueba otro inicio.");
          case "output": return setNote("El MP4 generado no pasó la revisión final. Prueba un tramo más corto.");
          case "timing": return setNote("La duración generada no coincide con la selección. Ajusta los extremos del corte.");
          default: return setNote("No se pudo procesar el vídeo. Recarga la página y vuelve a intentarlo.");
        }
      }
      if(!response.ok || response.headers.get("content-type")!=="video/mp4") throw new Error();
      const file=new File([await response.blob()],"NextVoice-recorte.mp4",{type:"video/mp4"});
      if(!controller.signal.aborted) {
        setOutput({file,url:URL.createObjectURL(file)});
        setNote("Recorte listo. Aún no se ha guardado en tu biblioteca.");
      }
    } catch {setNote("Conversión interrumpida. Puedes volver a intentarlo.");}
    finally {clearTimeout(timer);job.current=null;setWorking(false);}
  }
  return <>
    <fieldset className="min-w-0" disabled={working}>
      <label className="nv-source">Original MP4 · hasta 3 minutos · 720p · 20 MiB
        <input type="file" accept=".mp4,video/mp4" onChange={event=>{
          const file=event.target.files?.[0];
          event.target.value="";
          if(file) pick(file);
        }}/>
      </label>
      {source && <video key={source.url} ref={video} className="nv-cut-screen" src={source.url}
        playsInline preload="auto" aria-label="Original para recortar"
        onLoadedMetadata={({currentTarget:p})=>{
          const ms=Math.round(p.duration*1000);
          if(!Number.isFinite(ms) || ms<100 || ms>180000 || !p.videoWidth || !p.videoHeight ||
             Math.max(p.videoWidth,p.videoHeight)>1280 || Math.min(p.videoWidth,p.videoHeight)>720){
            setNote("Elige un vídeo de 0,1 a 180 segundos y hasta 720p.");setSource(null);return;
          }
          setTotal(ms);setFrom("0,000");setTo(seconds(Math.min(ms,maxMs)));setNote("");
        }}
        onError={()=>{setNote("No se pudo abrir el MP4.");setPlaying(false);setTotal(0);setSource(null);}}
        onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}
        onTimeUpdate={({currentTarget:p})=>{if(!p.paused && p.currentTime*1000>=end) p.pause();}}/>}
      {source && total>0 && <>
        <p>{source.file.name} · {seconds(total)} s</p>
        <div className="nv-cut-wave nv-cut-film" aria-hidden="true">
          {b>a && <span className="nv-cut-window" style={{left:a*100/total+"%",width:(b-a)*100/total+"%"}}/>}
          {playing && <span className="nv-cut-cursor" ref={marker} style={{left:a*100/total+"%"}}/>}
        </div>
        <label>Inicio<input type="range" min={0} max={total} step={1} value={a}
          aria-valuetext={seconds(a)+" segundos"} onChange={e=>change(seconds(e.target.valueAsNumber),to,e.target.valueAsNumber)}/></label>
        <label>Fin<input type="range" min={0} max={total} step={1} value={b}
          aria-valuetext={seconds(b)+" segundos"} onChange={e=>change(from,seconds(e.target.valueAsNumber),e.target.valueAsNumber)}/></label>
        <div className="nv-fields">
          <label>Inicio en segundos<input inputMode="decimal" value={from} onChange={e=>change(e.target.value,to,parseSeconds(e.target.value))}/></label>
          <label>Fin en segundos<input inputMode="decimal" value={to} onChange={e=>change(from,e.target.value,parseSeconds(e.target.value))}/></label>
        </div>
        <div role="status">{valid ? "Selección de "+seconds(end-start)+" s" :
          "Elige un tramo de 0,1 a 30 segundos dentro del original. Usa hasta tres decimales."}</div>
        <div className="nv-actions">
          <button type="button" className="nv-outline" disabled={!valid} onClick={preview}>{playing ? "Detener" : "Ver selección"}</button>
          <button type="button" className="nv-outline" onClick={()=>change("0,000",seconds(Math.min(total,maxMs)),0)}>Restablecer</button>
        </div>
        {!output && <>
          <p>Al crear el MP4 se envía el original completo al servidor para recortarlo temporalmente. No se guarda en tu biblioteca ni se publica.</p>
          <button type="button" className="nv-action mt-3" disabled={!valid || busy} onClick={convert}>Crear MP4</button>
        </>}
      </>}
    </fieldset>
    <p role="status">{note}</p>
    {working && <button type="button" className="nv-outline" onClick={()=>job.current?.abort()}>Cancelar espera</button>}
    {output && <>
      <video controls playsInline src={output.url} className="nv-cut-screen" aria-label="Resultado del recorte"
        onPlay={e=>pauseOthers(e.currentTarget)}/>
      <div className="nv-actions">
        <a className="nv-outline" download={output.file.name} href={output.url}>Descargar MP4</a>
          <TakeButtons file={output.file}/>
        {free && <button type="button" className="nv-action" disabled={busy}
          onClick={()=>{if(onClip(output.file)) close();}}>Usar como nuevo vídeo</button>}
      </div>
      <p>{!free && "Sin plaza disponible. "}Descarga el MP4 antes de cambiar la selección o cerrar.</p>
    </>}
  </>;
}
