import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { accepts, center, crop, type Kind } from "./crop";

const labels = {avatar:"foto",cover:"portada"};
export default function PictureEditor({id,onSaved}:{id:string;onSaved:()=>void}) {
  const [kind,select] = useState<Kind>("avatar");
  const [image,setImage] = useState<ImageBitmap|null>(null);
  const [position,move] = useState(center);
  const [busy,wait] = useState(false);
  const [note,tell] = useState("");
  const ref = useRef<HTMLCanvasElement>(null);
  const name = labels[kind];
  useEffect(()=>()=>{ image?.close(); },[image]);
  useLayoutEffect(()=>{
    const canvas = ref.current;
    if (!image || !canvas) return;
    const {sx,sy,sw,sh,w,h} = crop(image.width,image.height,kind,position);
    canvas.width=w;
    canvas.height=h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle="#1d102c";
    ctx.fillRect(0,0,w,h);
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(image,sx,sy,sw,sh,0,0,w,h);
  },[image,position,kind]);

  async function load(file:File) {
    setImage(null);
    if (!accepts(file.type,file.size)) return tell("Elige un JPG, PNG o WebP de hasta 10 MiB.");
    wait(true);
    tell("");
    try {
      const next = await createImageBitmap(file);
      if (next.width*next.height>32000000) {
        next.close();
        tell("La imagen supera los 32 megapíxeles. Prueba una más pequeña.");
        return;
      }
      move(center);
      setImage(next);
    } catch { tell("No se pudo abrir la imagen. Prueba otra imagen JPG o PNG."); }
    finally { wait(false); }
  }

  async function save(remove:boolean) {
    if (busy || (remove && !window.confirm("¿Eliminar la "+name+" personalizada y volver a la anterior o predeterminada?"))) return;
    wait(true);
    tell("Guardando…");
    try {
      const canvas = ref.current;
      const ctx = canvas?.getContext("2d");
      if (!remove && (!canvas || !ctx || !image)) throw new Error();
      const body = !remove && canvas && ctx
        ? new Uint8Array(ctx.getImageData(0,0,canvas.width,canvas.height).data) : undefined;
      const result = await fetch("/api/mi-imagen",{method:remove ? "DELETE" : "POST",body,
        headers:{"Content-Type":"application/octet-stream","x-nv-profile":id,"x-nv-kind":kind}});
      if (result.status===401 || result.status===403) return tell("Comprueba tu sesión y vuelve a entrar en el perfil.");
      if (result.status===429) return tell("Hay otras imágenes en proceso. Inténtalo en unos segundos.");
      if (result.status!==204) throw new Error();
      setImage(null);
      onSaved();
      tell((kind==="avatar" ? "Foto" : "Portada")+(remove ? " restaurada." : " guardada."));
    } catch { tell("No se pudo confirmar el cambio. Revisa la conexión y vuelve a intentarlo."); }
    finally { wait(false); }
  }

  return <section id="imagenes" className="nv-sheet scroll-mt-24">
    <h2>Foto y portada</h2>
    <p>Se guardan por separado y siguen la visibilidad de tu ficha. Solo se sube el recorte. La foto se guarda cuadrada, incluidas las esquinas que oculta el círculo.</p>
    <fieldset disabled={busy} className="min-w-0">
      <legend className="sr-only">Imagen que quieres cambiar</legend>
      <div className="nv-switches">
        {(["avatar","cover"] as const).map(k=><button key={k} type="button" aria-pressed={kind===k}
          onClick={()=>{ select(k); move(center); tell(""); }}>{k==="avatar" ? "Foto" : "Portada"}</button>)}
      </div>
      <label className="block my-4">Elegir {name} · JPG, PNG o WebP de hasta 10 MiB
        <input type="file" className="block max-w-full mt-2 file:cursor-pointer file:bg-purple-800 file:rounded-xl file:px-4 file:py-3 file:mr-3"
          accept="image/jpeg,image/png,image/webp" onChange={event=>{
            const file=event.target.files?.[0];
            event.target.value="";
            if (file) void load(file);
          }} />
      </label>
      {image && <div className="nv-framing">
        <canvas ref={ref} className={kind} aria-label={"Vista previa de la "+name} />
        <div>
          {(["zoom","x","y"] as const).map(axis=><label key={axis}>
            {{zoom:"Ampliación",x:"Posición horizontal",y:"Posición vertical"}[axis]} · {position[axis]} %
            <input type="range" min={axis==="zoom" ? 100 : 0} max={axis==="zoom" ? 300 : 100}
              value={position[axis]} onChange={e=>move({...position,[axis]:Number(e.target.value)})} />
          </label>)}
          <button type="button" className="nv-outline" onClick={()=>move(center)}>Centrar y ajustar</button>
        </div>
      </div>}
      <div className="nv-actions">
        {image && <>
          <button type="button" className="nv-action" onClick={()=>save(false)}>Guardar {name}</button>
          <button type="button" className="nv-outline" onClick={()=>{setImage(null);tell("");}}>Cancelar</button>
        </>}
        <button type="button" className="nv-outline" onClick={()=>save(true)}>Restaurar {name}</button>
      </div>
    </fieldset>
    <p role="status">{note}</p>
  </section>;
}
