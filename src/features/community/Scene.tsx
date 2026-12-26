import { useEffect, useState } from "react";
import { villainLines, currentLine } from "./challenge";
import { inspectTake, fits } from "./rehearsal";

export default function Scene() {
  const [url,setUrl]=useState("");
  const [line,setLine]=useState(-1);
  const [message,setMessage]=useState("");
  useEffect(()=>()=>{if(url) URL.revokeObjectURL(url);},[url]);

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
      <label className="nv-source">Abrir escena local · MP4 de hasta 30 s y 20 MiB
        <input type="file" accept=".mp4,video/mp4" onChange={event=>{
          const file=event.target.files?.[0];
          event.target.value="";
          if(!file) return;
          if(inspectTake(file.name,file.size)!=="video") return setMessage("Elige un MP4 de hasta 20 MiB.");
          setLine(-1);
          setMessage("");
          setUrl(URL.createObjectURL(file));
        }}/>
      </label>
      <p>Usa la versión para doblar de El Quinto Eco. Puedes ensayar también sin vídeo.</p>
      <p role="status">{message}</p>
    </div>
    {url && <div>
      <video src={url} key={url} playsInline controls preload="metadata" aria-label="Escena de referencia"
        onLoadedMetadata={e=>{if(!fits(e.currentTarget.duration)) clear("Elige un vídeo de hasta 30 segundos.");}}
        onTimeUpdate={e=>setLine(currentLine(e.currentTarget.currentTime))}
        onEnded={()=>setLine(-1)}
        onError={()=>clear("No se pudo reproducir la escena. Prueba otro MP4.")}/>
      <button type="button" className="nv-outline mt-3" onClick={()=>clear("")}>Quitar escena</button>
    </div>}
  </div>;
}
