import { TakeButtons } from "@/features/community/Rehearsal";
import { useEffect,useRef,useState } from "react";
import Icon from "@/components/ui/Icon";
import { wavePath } from "@/features/audio/publication";
import { playheadPercent,cut,eligible,maxMs,minMs,parseSeconds,rate,seconds,sourceMs,validRange } from "./trim";

type Track={buffer:AudioBuffer;total:number;wave:string;name:string};
type Props={profileId:string;full:boolean;busy:boolean;onClip:(file:File)=>void};

type Playback={clock:AudioContext;at:number};

function Playhead({playback,start,end,total}:{playback:Playback;start:number;end:number;total:number}) {
  const marker=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const element=marker.current;
    if(!element) return;
    let frame=0;
    function tick() {
      if(!element) return;
      const elapsed=playback.clock.currentTime-playback.at;
      element.style.left=playheadPercent(start,end,total,elapsed)+"%";
      if(elapsed*1000<end-start) frame=requestAnimationFrame(tick);
    }
    tick();
    return ()=>cancelAnimationFrame(frame);
  },[playback,start,end,total]);
  return <span ref={marker} className="nv-cut-cursor" style={{left:100*start/total+"%"}}/>;
}

async function load(file:File):Promise<Track> {
  if (!eligible(file.name,file.size)) throw new Error("Elige un MP3 de hasta 30 MiB.");
  const url=URL.createObjectURL(file);
  const probe=new Audio();
  try {
    await new Promise<void>((resolve,reject)=>{
      probe.onloadedmetadata=()=>resolve();
      probe.onerror=()=>reject(new Error("No se pudo leer el MP3."));
      probe.preload="metadata";
      probe.src=url;
    });
    if (!Number.isFinite(probe.duration) || probe.duration>sourceMs/1000+1)
      throw new Error("El original debe durar como máximo cinco minutos.");
  } finally { probe.removeAttribute("src"); probe.load(); URL.revokeObjectURL(url); }
  const context=new OfflineAudioContext(2,1,rate);
  const buffer=await context.decodeAudioData(await file.arrayBuffer());
  const total=Math.floor(buffer.length/(rate/1000));
  if (total<minMs || total>sourceMs || buffer.sampleRate!==rate || buffer.numberOfChannels>2)
    throw new Error("Elige un MP3 mono o estéreo de 0,1 segundos a 5 minutos.");
  const left=buffer.getChannelData(0);
  const peaks=new Float32Array(24000);
  for (let channel=0;channel<buffer.numberOfChannels;channel++) {
    const samples=buffer.getChannelData(channel);
    for(let i=0;i<samples.length;i++){
      const index=Math.floor(i*peaks.length/left.length);
      peaks[index]=Math.max(peaks[index],Math.abs(samples[i]));
    }
  }
  return {buffer,total,wave:wavePath(peaks,960),name:file.name};
}

export default function AudioStudio({profileId,full,busy,onClip}:Props) {
  const [open,toggle]=useState(false);
  const [track,setTrack]=useState<Track|null>(null);
  const [from,setFrom]=useState("0,000");
  const [to,setTo]=useState("0,000");
  const [output,setOutput]=useState<{file:File;url:string}|null>(null);
  const [playing,play]=useState<Playback|null>(null);
  const [working,wait]=useState(false);
  const [note,tell]=useState("");
  const active=useRef<AudioBufferSourceNode|null>(null);
  const context=useRef<AudioContext|null>(null);
  const start=parseSeconds(from),end=parseSeconds(to);
  const total=track?.total ?? 0;
  const valid=validRange(start,end,total);
  const url=output?.url;
  useEffect(()=>()=>{if(url) URL.revokeObjectURL(url);},[url]);
  useEffect(()=>()=>{void context.current?.close();},[]);

  function stop() {
    const node=active.current;
    active.current=null;
    if(node) {node.onended=null;node.stop();node.disconnect();}
    play(null);
  }
  useEffect(()=>{
    if(!playing) return;
    function interrupt() {
      if(active.current) stop();
    }
    document.addEventListener("play",interrupt,true);
    return ()=>document.removeEventListener("play",interrupt,true);
  },[playing]);

  function change(a:string,b:string) {
    stop();
    setFrom(a);setTo(b);
    setOutput(null);tell("");
  }
  function close() {
    change("0,000","0,000");
    void context.current?.close();
    context.current=null;
    setTrack(null);toggle(false);
  }
  async function pick(file:File) {
    if(!eligible(file.name,file.size)) return tell("Elige un MP3 de hasta 30 MiB.");
    setTrack(null);
    change("0,000","0,000");
    wait(true);tell("Preparando la onda…");
    try {
      const result=await load(file);
      setTrack(result);
      change("0,000",seconds(Math.min(result.total,maxMs)));
    } catch(error) {
      tell(error instanceof Error && !(error instanceof DOMException) ? error.message : "No se pudo abrir el audio. Prueba otro MP3.");
    } finally { wait(false); }
  }
  function preview() {
    if (playing) return stop();
    if (!track || !valid) return;
    try {
      document.querySelectorAll<HTMLMediaElement>("audio,video").forEach(player=>player.pause());
      const ctx=context.current ?? new AudioContext();
      context.current=ctx;
      const node=ctx.createBufferSource();
      // Acotar la copia que usa Web Audio al fragmento seleccionado.
      const offset=start*(rate/1000);
      const slice=ctx.createBuffer(track.buffer.numberOfChannels,(end-start)*(rate/1000),rate);
      for(let channel=0;channel<slice.numberOfChannels;channel++){
        slice.getChannelData(channel).set(track.buffer.getChannelData(channel).subarray(offset,offset+slice.length));
      }
      node.buffer=slice;
      node.connect(ctx.destination);
      active.current=node;
      node.onended=()=>{
        node.disconnect();
        if (active.current===node) {active.current=null;play(null);}
      };
      void ctx.resume().catch(()=>{if(active.current===node){stop();tell("No se pudo iniciar el audio.");}});
      const at=ctx.currentTime;
      node.start(at);
      play({clock:ctx,at});
    } catch {stop();tell("No se pudo iniciar el audio.");}
  }
  async function renderClip() {
    if (!track || !valid || working) return;
    stop();wait(true);tell("Creando MP3…");
    try {
      const left=track.buffer.getChannelData(0);
      const right=track.buffer.numberOfChannels===1 ? left : track.buffer.getChannelData(1);
      const response=await fetch("/api/recortar-audio",{method:"POST",
        headers:{"Content-Type":"application/octet-stream","x-nv-profile":profileId,"x-nv-ms":String(end-start)},
        body:cut(left,right,start,end),signal:AbortSignal.timeout(45000)});
      if(response.status===401 || response.status===403) return tell("Comprueba tu sesión profesional.");
      if(response.status===429) return tell("Hay conversiones en curso. Vuelve a intentarlo en unos segundos.");
      if(!response.ok || response.headers.get("content-type")!=="audio/mpeg") throw new Error();
      const file=new File([await response.blob()],"NextVoice-recorte.mp3",{type:"audio/mpeg"});
      setOutput({file,url:URL.createObjectURL(file)});
      tell("MP3 listo. Todavía no se ha guardado en tu biblioteca.");
    } catch {tell("No se pudo crear el MP3. Conservamos tu selección para reintentar.");}
    finally {wait(false);}
  }
  const a=Number.isFinite(start) ? Math.min(start,total) : 0;
  const b=Number.isFinite(end) ? Math.min(end,total) : total;
  return <section className="nv-studios">
    <div className="nv-studio-head">
      <div><small>NextVoice Studios</small><h3>Recortar audio</h3></div>
      <button type="button" className="nv-outline" disabled={working || busy} aria-expanded={open}
        onClick={()=>open ? close() : toggle(true)}><Icon name="sound" />{open ? "Cerrar y descartar" : "Abrir cortador"}</button>
    </div>
    {open && <fieldset disabled={working || busy} className="min-w-0">
      {track && <p>Descarga el recorte que quieras conservar antes de cambiar de original.</p>}
      <label className="nv-source">Original MP3 · hasta 5 minutos y 30 MiB
        <input type="file" accept=".mp3,audio/mpeg" onChange={event=>{
          const file=event.target.files?.[0];
          event.target.value="";
          if(file) void pick(file);
        }} />
      </label>
      {track && <>
        <strong>{track.name} · {seconds(total)} s</strong>
        <div className="nv-cut-wave" aria-hidden="true">
          <svg viewBox="0 0 960 40" preserveAspectRatio="none"><path d={track.wave}/></svg>
          {b>a && <svg viewBox="0 0 960 40" preserveAspectRatio="none"
            style={{clipPath:"inset(0 "+(100-b*100/total)+"% 0 "+a*100/total+"%)"}}><path d={track.wave}/></svg>}
          <i style={{left:a*100/total+"%"}}/><i style={{left:b*100/total+"%"}}/>
          {playing && <Playhead playback={playing} start={start} end={end} total={total}/>}
        </div>
        <label>Inicio<input type="range" min={0} max={total} step={1} value={a}
          aria-valuetext={seconds(a)+" segundos"} onChange={e=>change(seconds(e.target.valueAsNumber),to)}/></label>
        <label>Fin<input type="range" min={0} max={total} step={1} value={b}
          aria-valuetext={seconds(b)+" segundos"} onChange={e=>change(from,seconds(e.target.valueAsNumber))}/></label>
        <div className="nv-fields">
          <label>Inicio en segundos<input inputMode="decimal" value={from} onChange={e=>change(e.target.value,to)}/></label>
          <label>Fin en segundos<input inputMode="decimal" value={to} onChange={e=>change(from,e.target.value)}/></label>
        </div>
        <div role="status">{valid ? "Selección de "+seconds(end-start)+" s · máximo 30 s"
          : !Number.isFinite(start) || !Number.isFinite(end) ? "Escribe segundos con hasta tres decimales."
          : end>total || start>total ? "Los tiempos superan la duración del original."
          : end-start>maxMs ? "Elige un fragmento de hasta 30 segundos."
          : "El fin debe estar al menos 0,1 segundos después del inicio."}</div>
        <div className="nv-actions">
          <button type="button" className="nv-outline" disabled={!valid} onClick={preview}>{playing ? "Detener" : "Escuchar selección"}</button>
          <button type="button" className="nv-outline" onClick={()=>change("0,000",seconds(Math.min(total,maxMs)))}>Restablecer</button>
          {!output && <button type="button" className="nv-action" disabled={!valid} onClick={renderClip}>Crear MP3</button>}
        </div>
        <p>Al crear el MP3 se envía solo la selección al servidor para convertirla. El original permanece en tu dispositivo.</p>
      </>}
      <p role="status">{note}</p>
      {output && <>
        <audio className="w-full mt-3" controls src={output.url} onPlay={stop} aria-label="MP3 recortado" />
        <div className="nv-actions">
          <a className="nv-outline" download={output.file.name} href={output.url}>Descargar MP3</a>
          <TakeButtons file={output.file}/>
          {!full && <button type="button" className="nv-action" onClick={()=>{onClip(output.file);close();}}>Usar como nueva demo</button>}
        </div>
        {full && <p>Las cuatro plazas están ocupadas. Puedes descargar el MP3 sin cambiar tus demos.</p>}
      </>}
    </fieldset>}
  </section>;
}
