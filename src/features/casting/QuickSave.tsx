import { useEffect, useId, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cleanName, colors, saveArgs, tint, type Choice, type Folder } from "./folders";

export function ColorPicker({ value, change }: { value:string; change:(value:string)=>void }) {
  return <fieldset className="nv-color-choice">
    <legend>Color de carpeta</legend>
    {colors.map(([key,label,hex]) =>
      <button key={key} type="button" aria-pressed={value===key} onClick={() => change(key)}>
        <i style={{background:hex}} aria-hidden="true" />{label}
      </button>)}
  </fieldset>;
}

export async function folderList(viewer:string,signal:AbortSignal) {
  const folders: Folder[] = [];
  const db = createClient();
  for (let offset=0; ; offset+=100) {
    const rows = await db.from("casting_folders").select("id,name,color").eq("owner_id",viewer)
      .order("created_at",{ascending:false}).order("id").range(offset,offset+99).abortSignal(signal);
    if (rows.error) throw rows.error;
    folders.push(...rows.data);
    if (rows.data.length<100) return folders;
  }
}

async function options(viewer:string,item:Choice,signal:AbortSignal) {
  const db=createClient();
  const folders=await folderList(viewer,signal);
  const added=new Set<string>();
  for (let offset=0; ; offset+=100) {
    const rows=await db.from("casting_items").select("folder_id").eq("owner_id",viewer)
      .eq(item.professional ? "professional_id" : "demo_id",item.id).order("folder_id")
      .range(offset,offset+99).abortSignal(signal);
    if (rows.error) throw rows.error;
    for (const entry of rows.data) added.add(entry.folder_id);
    if (rows.data.length<100) return {folders,added};
  }
}

type Props = {viewer:string; item:Choice; saved:boolean; close:(folder?:string)=>void};

export default function QuickSave({viewer,item,saved,close}:Props) {
  const title=useId();
  const dialog=useRef<HTMLDialogElement>(null);
  const writing=useRef(false);
  const [data,setData]=useState<Awaited<ReturnType<typeof options>>|null>(null);
  const [creating,setCreating]=useState(false);
  const [name,setName]=useState("");
  const [color,setColor]=useState("violet");
  const [note,setNote]=useState("");
  const [busy,setBusy]=useState(false);

  useEffect(() => {
    const controller=new AbortController();
    const panel=dialog.current;
    panel?.showModal();
    options(viewer,item,controller.signal).then(result => {
      if (controller.signal.aborted) return;
      setData(result);
      setCreating(!result.folders.length);
    }).catch(() => {
      if (!controller.signal.aborted) setNote("No se pudieron cargar las carpetas. Cierra y vuelve a intentarlo.");
    });
    return () => { controller.abort(); panel?.close(); };
  },[viewer,item]);

  async function save(folder?:Folder) {
    const args=saveArgs(viewer,item,folder?.id ?? null,name,color);
    if (!args || writing.current) return;
    writing.current=true;
    setBusy(true);
    setNote("");
    try {
      const result=await createClient().rpc("nv_casting_save",args).abortSignal(AbortSignal.timeout(15000));
      if (result.error?.code==="23505") { setNote("Ya existe una carpeta con ese nombre."); return; }
      if (result.error || !result.data) throw new Error();
      close(folder?.name ?? cleanName(name));
    } catch {
      setNote("No se pudo confirmar el cambio. Comprueba Mi selección antes de reintentar.");
    } finally { writing.current=false; setBusy(false); }
  }

  return <dialog ref={dialog} className="nv-contact nv-quick-save" aria-labelledby={title}
    onCancel={event => {event.preventDefault(); if (!writing.current) close();}}>
    <small>{item.professional ? "PERFIL" : "DEMO"} · {item.title}</small>
    <h2 id={title}>Guardar en carpeta</h2>
    {!saved && <p>También se guardará en Mi selección.</p>}
    <div role="status">{busy ? "Guardando…" : note || (!data ? "Buscando carpetas…" : "")}</div>
    {data && !creating && <>
      {data.folders.map(folder => {
        const exists=data.added.has(folder.id);
        return <button className="nv-folder-choice" key={folder.id} disabled={busy || exists}
          onClick={() => save(folder)} type="button">
          <i style={{background:tint(folder.color)}} aria-hidden="true" />
          <strong>{folder.name}</strong><span>{exists ? "Ya está" : "Añadir"}</span>
        </button>;
      })}
      <button type="button" disabled={busy} className="nv-more" onClick={() => setCreating(true)}>+ Nueva carpeta</button>
    </>}
    {data && creating && <form className="nv-fields" onSubmit={event => {event.preventDefault();void save();}}>
      <label>Nombre de la carpeta · hasta 60 caracteres
        <input value={name} onChange={event => setName(event.target.value)} placeholder="Ej. Voces de animación" />
      </label>
      <ColorPicker value={color} change={setColor} />
      <button className="nv-action" disabled={busy || !cleanName(name)}>Crear y guardar</button>
      {data.folders.length>0 && <button type="button" className="nv-more" disabled={busy}
        onClick={() => {setCreating(false);setNote("");}}>Volver a mis carpetas</button>}
    </form>}
    <footer><button type="button" className="nv-outline" disabled={busy} onClick={() => close()}>Cancelar</button></footer>
  </dialog>;
}
