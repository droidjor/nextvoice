"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { createClient } from "@/lib/supabase/client";
import { libraryProblem, fields, linkOf, prepare, reorder, validate, type Credit, type MediaChoice } from "./credits";

export default function Editor({profileId}:{profileId:string}) {
  const [before,snapshot] = useState<Credit[]|null>(null);
  const [rows,setRows] = useState<Credit[]>([]);
  const [audio,setAudio] = useState<MediaChoice[]>([]);
  const [videos,setVideos] = useState<MediaChoice[]>([]);
  const [busy,wait] = useState(false);
  const [message,tell] = useState("");
  const dirty = before !== null && JSON.stringify(before)!==JSON.stringify(rows);

  useEffect(()=>{
    if (!dirty) return;
    function warn(e:BeforeUnloadEvent) { e.preventDefault(); e.returnValue = true; }
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);

  async function open() {
    wait(true);
    tell("Consultando tu biblioteca…");
    try {
      const db = createClient();
      const {data:{user},error} = await db.auth.getUser();
      if (error || !user || user.id!==profileId) {
        tell("No se pudo confirmar la sesión de este perfil. Recarga la página y comprueba tu cuenta.");
        return;
      }
      const [list,demos,clips] = await Promise.all([
        db.from("profile_highlights").select(fields).eq("profile_id",profileId).order("slot"),
        db.from("voice_demos").select("id,title").eq("profile_id",profileId).eq("status","published"),
        db.from("profile_videos").select("id,title").eq("profile_id",profileId).eq("status","published")
      ]);
      if (list.error) return tell(libraryProblem("los destacados",list.status,list.error.code));
      if (demos.error) return tell(libraryProblem("las demos",demos.status,demos.error.code));
      if (clips.error) return tell(libraryProblem("los vídeos",clips.status,clips.error.code));
      snapshot(list.data);
      setRows(list.data);
      setAudio(demos.data);
      setVideos(clips.data);
      tell("");
    } catch { tell("La consulta de la biblioteca se interrumpió. Comprueba la conexión y vuelve a intentarlo."); }
    finally { wait(false); }
  }

  function change(next:Credit[]) {
    setRows(next);
    tell("");
  }

  async function save() {
    if (!before || busy || !dirty) return;
    const problem = validate(rows,audio,videos);
    if (problem) return tell(problem);
    const next = prepare(rows);
    wait(true);
    tell("Guardando…");
    try {
      const {data,error} = await createClient().rpc("nv_save_highlights",{
        p_account:profileId,p_before:before,p_items:next
      });
      if (error) throw new Error();
      if (data !== true) return tell("La lista cambió en otra pestaña. Cancela y vuelve a abrirla para ver la versión actual.");
      snapshot(null);
      tell("Destacados guardados. Se mostrarán mientras tu ficha esté visible.");
    } catch {
      tell("No se pudo confirmar el guardado. Comprueba tu sesión y que los archivos sigan publicados.");
    } finally { wait(false); }
  }

  return <section id="destacados" className="nv-sheet scroll-mt-24">
    <h2><Icon name="cup" />Trabajos destacados</h2>
    <p>Elige hasta tres trabajos. Puedes vincular una demo o un vídeo ya publicado. Al retirar el archivo, el texto seguirá en tu ficha.</p>
    {!before ? <button type="button" className="nv-outline mt-4" disabled={busy} onClick={open}>Gestionar destacados</button>
      : <form onSubmit={event=>{event.preventDefault(); void save();}}>
        <fieldset disabled={busy} className="min-w-0">
          <legend className="mt-4 font-bold">{rows.length} de 3 trabajos</legend>
          {rows.map((row,i)=>{
            const patch = (part:Partial<Credit>)=>change(rows.map(r=>r===row ? {...r,...part} : r));
            const missing = (row.demo_id && !audio.some(a=>a.id===row.demo_id)) ||
              (row.video_id && !videos.some(v=>v.id===row.video_id));
            return <fieldset className="nv-work" key={row.slot}>
              <legend>Trabajo {i+1}</legend>
              <div className="nv-fields">
                <label>Producción<input required value={row.title} placeholder="El Quinto Eco"
                  onChange={e=>patch({title:e.target.value})} /></label>
                <label>Personaje o función<input required value={row.credit} placeholder="Villano · Doblaje"
                  onChange={e=>patch({credit:e.target.value})} /></label>
                <label>Año (opcional)<input type="number" min="1000" max="9999" inputMode="numeric"
                  value={row.work_year ?? ""} onChange={e=>patch({work_year:e.target.value ? Number(e.target.value) : null})} /></label>
                <label>Multimedia<select value={linkOf(row)} onChange={e=>{
                  const [kind,id] = e.target.value.split(":");
                  patch({demo_id:kind==="audio" ? id : null,video_id:kind==="video" ? id : null});
                }}>
                  <option value="">Sin archivo</option>
                  {missing && <option disabled value={linkOf(row)}>Retirado · Elige otra opción</option>}
                  {audio.map(a=><option key={a.id} value={"audio:"+a.id}>Audio · {a.title}</option>)}
                  {videos.map(v=><option key={v.id} value={"video:"+v.id}>Vídeo · {v.title}</option>)}
                </select></label>
              </div>
              <div className="nv-actions">
                <button type="button" className="nv-outline" disabled={!i} onClick={()=>change(reorder(rows,i,-1))}>Subir</button>
                <button type="button" className="nv-outline" disabled={i===rows.length-1} onClick={()=>change(reorder(rows,i,1))}>Bajar</button>
                <button type="button" className="nv-outline" onClick={()=>change(rows.filter(r=>r!==row))}>Quitar destacado</button>
              </div>
            </fieldset>;
          })}
          <div className="nv-actions">
            {rows.length<3 && <button className="nv-outline" type="button" onClick={()=>change([...rows,{
              slot:Math.max(0,...rows.map(r=>r.slot))+1,title:"",credit:"",work_year:null,demo_id:null,video_id:null
            }])}>+ Añadir trabajo</button>}
            <button type="submit" className="nv-action" disabled={!dirty}>Guardar destacados</button>
            <button type="button" className="nv-outline" onClick={()=>{
              if (!dirty || window.confirm("¿Descartar los cambios en destacados?")) {snapshot(null);tell("");}
            }}>Cancelar</button>
          </div>
          <p>Se guardan por separado. Quien pueda ver tu ficha verá los trabajos guardados. Quitar un destacado conserva el archivo.</p>
        </fieldset>
      </form>}
    <p role="status">{message}</p>
  </section>;
}
