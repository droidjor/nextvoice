import { useEffect, useRef, useState } from "react";
import { villainLines, currentLine } from "./challenge";
import { inspectTake, fits } from "./rehearsal";

const official="/api/escena-reto";
export default function Scene() {
  const picker=useRef<HTMLInputElement>(null);
  const [name,setName]=useState("");
  const [url,setUrl]=useState(official);
  const [line,setLine]=useState(-1);
  const [message,setMessage]=useState("");
  useEffect(()=>()=>{if(url && url!==official) URL.revokeObjectURL(url);},[url]);

  function clear(note:string) {
    setUrl("");
    setLine(-1);
    setMessage(note);
  }

  return <div className="nv-scene">
    <div>
      <h2>El Quinto Eco · Villano</h2>
      <p>Espera a que suenen los cinco pitidos. Entra con la pregunta y deja una pausa antes de la última frase.</p>
      <ol aria-label="Guion con tiempos aproximados">
        {villainLines.map(({at,line:text},index)=>
          <li key={at} aria-current={index===line ? "step" : undefined}>
            <span>{(at/1000).toFixed(2).replace(".",",")} s</span>{text}
          </li>)}
      </ol>
      <p>{url===official ? "Escena del reto · Sin doblaje · 14 s" : url ? "En tu dispositivo · "+name : "También puedes ensayar solo con el guion."}</p>
      <div className="nv-actions">
        {url!==official && <button type="button" className="nv-action" onClick={()=>{
          setLine(-1);setMessage("");setUrl(official);
        }}>Abrir escena del reto</button>}
        <button type="button" className="nv-outline" onClick={()=>picker.current?.click()}>
          {url && url!==official ? "Cambiar MP4 local" : "Elegir MP4 local"}
        </button>
        <input hidden ref={picker} type="file" accept=".mp4,video/mp4" onChange={event=>{
          const file=event.target.files?.[0];
          event.target.value="";
          if(!file) return;
          if(inspectTake(file.name,file.size)!=="video") return setMessage("Elige un MP4 de hasta 20 MiB.");
          setLine(-1);
          setMessage("");
          setName(file.name);
          setUrl(URL.createObjectURL(file));
        }}/>
      </div>
      <p className="mt-3">MP4 local opcional · Hasta 30 s y 20 MiB. El archivo se queda en tu dispositivo.</p>
      <p role="status">{message}</p>
    </div>
    {url && <div>
      <video src={url} key={url} playsInline controls preload="metadata" aria-label="Escena de referencia"
        onLoadedMetadata={e=>{if(!fits(e.currentTarget.duration)) clear("Elige un vídeo de hasta 30 segundos.");}}
        onTimeUpdate={e=>setLine(currentLine(e.currentTarget.currentTime))}
        onEnded={()=>setLine(-1)}
        onError={()=>clear(url===official
          ? "Escena no disponible. Comprueba tu sesión, vuelve a abrir la escena o elige un MP4 local."
          : "No se pudo reproducir la escena. Prueba otro MP4.")}/>
      <button type="button" className="nv-outline mt-3" onClick={()=>clear("")}>Quitar escena</button>
    </div>}
  </div>;
}
