import CastingQueue from "./CastingQueue";
import Link from "next/link";
import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { createClient } from "@/lib/supabase/client";
import { readPeople } from "@/features/profiles/SavedPeople";
import { profilePath } from "@/features/profiles/directory";
import { matchesPerson } from "@/features/profiles/peopleList";
import { categoryLabel } from "@/features/profiles/categories";
import { matchSelection, type Picked } from "@/features/audio/selection";
import { listeningSession } from "@/features/audio/directoryAudio";
import { categoryName } from "@/features/audio/presentation";
import PublishedPlayer from "@/features/audio/PublishedPlayer";
import { ColorPicker, folderList } from "./QuickSave";
import { tint, cleanName, contents, totals, type Folder, type Entry } from "./folders";

type Data = { folders:Folder[]; entries:Entry[]; people:Awaited<ReturnType<typeof readPeople>> };

async function readCasting(viewer:string, signal:AbortSignal):Promise<Data> {
  const db = createClient();
  const folders = await folderList(viewer,signal);
  const entries:Entry[] = [];
  for (let offset=0; ; offset+=100) {
    const rows = await db.from("casting_items").select("id,folder_id,professional_id,demo_id")
      .eq("owner_id",viewer).order("id").range(offset,offset+99).abortSignal(signal);
    if (rows.error) throw rows.error;
    entries.push(...rows.data);
    if (rows.data.length<100) break;
  }
  return {folders,entries,people:await readPeople(viewer,signal)};
}

export type CastingNavigation = { backToFolders: () => void };

export default function Casting({viewer,demos,ref}:{
  viewer:string; demos:Picked[]; ref?:Ref<CastingNavigation>;
}) {
  const [data,setData] = useState<Data|null>(null);
  const [active,setActive] = useState("");
  const [edit,setEdit] = useState(false);
  const [adding,setAdding] = useState(false);
  const [color,setColor] = useState("violet");
  const [name,setName] = useState("");
  const [query,setQuery] = useState("");
  const [note,setNote] = useState("");
  const [busy,setBusy] = useState(false);
  const [claim] = useState(() => listeningSession());
  const lock = useRef(false);
  const version = useRef(0);

  useEffect(() => {
    let request: AbortController | undefined;
    function cancelPrevious() {
      // Invalidar también las respuestas que ya estén en la cola de promesas.
      const next = ++version.current;
      request?.abort();
      return next;
    }
    function reload() {
      if (lock.current) return;
      const seq = cancelPrevious();
      request = new AbortController();
      readCasting(viewer, request.signal).then(result => {
        if (version.current === seq) setData(result);
      }).catch(() => {
        if (version.current === seq) {
          setData(null);
          setNote("No se pudieron consultar tus carpetas. Recarga la página para reintentar.");
        }
      });
    }
    reload();
    window.addEventListener("focus",reload);
    return () => {
      cancelPrevious();
      window.removeEventListener("focus",reload);
    };
  },[viewer]);

  const folder = data?.folders.find(f => f.id === active);
  const label = cleanName(name);
  function open(id:string) {
    setActive(id);
    setEdit(false);
    setAdding(false);
    setName("");
    setQuery("");
    setNote("");
  }

  function backToFolders() {
    if (folder && !lock.current) open("");
  }

  useImperativeHandle(ref, () => ({ backToFolders }));

  async function change(action:"save"|"delete"|"person"|"demo", target="", remove=false) {
    if (lock.current || (action === "save" && !label)) return;
    if (action === "delete" && !window.confirm("¿Eliminar «"+folder?.name+"»? Conservarás tus favoritos.")) return;
    lock.current=true;
    const seq = ++version.current;
    setBusy(true);
    setNote("");
    let saved=false;
    try {
      const db=createClient();
      const session=await db.auth.getUser();
      if (session.data.user?.id !== viewer || seq !== version.current) throw new Error();
      let next=active;
      let feedback="";
      if (action==="save") {
        const result = folder
          ? await db.from("casting_folders").update({name:label,color}).eq("owner_id",viewer).eq("id",folder.id).select("id").single()
          : await db.from("casting_folders").insert({name:label,color}).select("id").single();
        if (result.error) {
          if (result.error.code==="23505") { setNote("Ya tienes una carpeta con ese nombre."); return; }
          throw result.error;
        }
        next=result.data.id;
        feedback=folder ? "Carpeta actualizada." : "Carpeta creada.";
      } else if (action==="delete" && folder) {
        const result=await db.from("casting_folders").delete().eq("owner_id",viewer).eq("id",folder.id).select("id").single();
        if (result.error) throw result.error;
        next="";
        feedback="Carpeta eliminada. Has conservado tus favoritos.";
      } else if (folder && target && (action==="person" || action==="demo")) {
        const person=action==="person";
        const result=remove
          ? await db.from("casting_items").delete().eq("owner_id",viewer).eq("folder_id",folder.id)
            .eq(person ? "professional_id" : "demo_id",target)
          : person
            ? await db.from("casting_items").insert({folder_id:folder.id,professional_id:target})
            : await db.from("casting_items").insert({folder_id:folder.id,demo_id:target});
        if (result.error && result.error.code!=="23505") throw result.error;
        feedback=remove ? "Se ha quitado solo de esta carpeta." : "Añadido a la carpeta.";
      } else return;
      saved=true;
      const updated=await readCasting(viewer,AbortSignal.timeout(15000));
      if (version.current!==seq) return;
      setData(updated);
      if (action==="save" || action==="delete") open(next);
      setNote(feedback);
    } catch {
      if (version.current===seq) setNote(saved ? "Cambio registrado. Recarga para comprobarlo." :
        "No se pudo confirmar el cambio. Recarga y revisa tus favoritos.");
    } finally { lock.current=false; setBusy(false); }
  }

  if (!data) return <p role="status">{note || "Cargando carpetas…"}</p>;
  const selected=contents(data.entries,active);
  const people=data.people.filter(row => (adding ? !!row.person : selected.people.has(row.id)) &&
    matchesPerson(row.person,query,categoryLabel));
  const clips=demos.filter(row => (adding ? !!row.available : selected.demos.has(row.id)) &&
    matchSelection(row,query,"",row.available ? categoryName(row.available.demo.category) : ""));
  function toggle(kind:"demo"|"person",id:string) {
    const included=(kind==="person" ? selected.people : selected.demos).has(id);
    return <button type="button" disabled={busy} className="nv-outline"
      onClick={() => change(kind,id,included)}>{included ? "Quitar de la carpeta" : "+ Añadir"}</button>;
  }
  const tracks = clips.flatMap(row => row.available ? [row.available] : []);
  return <section className="nv-casting">
    <div className="nv-mail-bar">
      {folder && <button className="nv-more" disabled={busy} onClick={backToFolders}>← Carpetas</button>}
      <h2>{folder?.name ?? "Carpetas de casting"}</h2>
      {!edit && <button className={folder ? "nv-outline" : "nv-action"} disabled={busy}
        onClick={() => {setColor(folder?.color ?? "violet");setName(folder?.name ?? "");setEdit(true);setNote("");}}>
        {folder ? "Editar carpeta" : "+ Nueva carpeta"}</button>}
    </div>
    {edit && <form className="nv-sheet nv-fields" onSubmit={event => {event.preventDefault();void change("save");}}>
      <label>Nombre de la carpeta · hasta 60 caracteres
        <input value={name} onChange={event => setName(event.target.value)} placeholder="Serie de animación" />
      </label>
      <ColorPicker value={color} change={setColor} />
      <div className="nv-mail-bar">
        <button type="button" className="nv-outline" disabled={busy} onClick={() => setEdit(false)}>Cancelar</button>
        <button className="nv-action" disabled={busy || !label}>{folder ? "Guardar cambios" : "Crear"}</button>
      </div>
    </form>}
    <div role="status">{busy ? "Guardando…" : note}</div>
    {!folder ? <>
      {!data.folders.length && !edit && <div className="nv-sheet">
        <h3>Prepara tu primer casting</h3>
        <p>Crea una carpeta por proyecto o personaje y elige perfiles y demos de Mi selección.</p>
      </div>}
      <div className="nv-shelf-grid">
        {data.folders.map(f => {
          const list=contents(data.entries,f.id);
          return <button key={f.id} className="nv-folder" style={{borderTopColor:tint(f.color)}} disabled={busy} onClick={() => open(f.id)}>
            <svg width="44" height="38" viewBox="0 0 44 38" aria-hidden="true">
              <path fill={tint(f.color)} opacity=".6" d="M1 7Q1 3 6 3H17L22 8H38Q43 8 43 13V31H1Z"/>
              <path fill={tint(f.color)} d="M1 14H43V30Q43 35 38 35H6Q1 35 1 30Z"/>
            </svg>
            <strong>{f.name}</strong><span>{totals(list.people.size,list.demos.size)}</span>
          </button>;
        })}
      </div>
    </> : <>
      <div className="nv-mail-bar">
        <span>{totals(selected.people.size,selected.demos.size)}</span>
        <button disabled={busy} className="nv-action" onClick={() => {setAdding(!adding);setQuery("");setNote("");}}>
          {adding ? "Ver carpeta" : "+ Añadir favoritos"}</button>
      </div>
      <div className="nv-fields"><label>{adding ? "Buscar en mis favoritos" : "Buscar en esta carpeta"}
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Profesional o título de demo" />
      </label></div>
      {!people.length && !clips.length && <p>{query ? "Sin coincidencias." : adding ?
        "Guarda primero un profesional o una demo desde Comunidad." : "Añade tus favoritos para empezar."}</p>}
      {!!people.length && <h3>Profesionales</h3>}
      <div className="nv-shelf-grid">{people.map(({id,person}) => {
        const href=person && profilePath(person.username);
        const title=person?.full_name?.trim() || person?.username || (person ? "Profesional" : "Perfil no disponible");
        return <article className="nv-shelf-card" key={id}>
          {href ? <Link className="nv-more" href={href}>{title} →</Link> : <strong>{title}</strong>}
          {toggle("person",id)}
        </article>;
      })}</div>
      {!!clips.length && <h3>Demos</h3>}
      {!adding && tracks.length > 1 && <CastingQueue claim={claim} tracks={tracks}
        key={[folder.id, ...tracks.map(t => t.demo.id)].join(":")} />}
      <div className="nv-shelf-grid">{clips.map(({id,available}) =>
        <article className="nv-shelf-card" key={id}>
          {available ? <><strong>{available.voice.full_name || available.voice.username || "Profesional"}</strong>
            <PublishedPlayer demo={available.demo} claimAudio={claim} /></> : <strong>Demo no disponible</strong>}
          {toggle("demo",id)}
        </article>)}</div>
      <button disabled={busy} className="nv-delete-folder" onClick={() => change("delete")}>Eliminar carpeta</button>
    </>}
  </section>;
}
