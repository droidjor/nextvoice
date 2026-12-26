"use client";

import { useEffect, useState } from "react";
import AudioStudio from "@/features/studios/AudioStudio";
import Icon from "@/components/ui/Icon";
import { categories, categoryName, publishedOrder } from "./presentation";
import { demoLimit, pilot } from "./pilot";

type Demo = { display_order: number; category: string; slot: number; id: string; title: string; size_bytes: number; duration_ms: number; status: string };
const endpoint = "/api/mi-demo";
const fallback = "No se pudo completar la operación. Recarga la página para comprobar el estado.";

async function readResult(response: Response): Promise<Demo | null> {
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || fallback);
  return result.demo;
}

function Category({ value, busy }: { value: string; busy: boolean }) {
  return <label>Categoría<select name="category" defaultValue={value} disabled={busy}>
    {categories.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
  </select></label>;
}

function Playback({ profileId, demo }: { profileId: string; demo: Demo }) {
  const [src, setSrc] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    let url = "";
    async function download() {
      const response = await fetch(endpoint, { cache: "no-store", signal: controller.signal,
        headers: { "x-nv-profile": profileId, "x-nv-demo": demo.id } });
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob);
      setSrc(url);
    }
    download().catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url); };
  }, [demo.id, profileId]);
  if (failed) return <p role="alert">No se pudo cargar el audio. Recarga para reintentar.</p>;
  return src ? <audio className="mt-4 w-full" controls src={src} aria-label={demo.title}
    onError={() => setFailed(true)} /> : <p role="status">Cargando audio…</p>;
}

export default function PrivateDemo({ profileId, visible }: { profileId: string; visible: boolean }) {
  const [demos, setDemos] = useState<Demo[]>();
  const [selected, setSelected] = useState("");
  const demo = demos?.find(item => item.id === selected);
  const [sourceKey,resetInput] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [editing, setEditing] = useState(false);
  const published = publishedOrder(demos ?? []);
  const position = published.findIndex(item => item.id === selected);
  const [listen, setListen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { cache: "no-store", signal: controller.signal, headers: { "x-nv-profile": profileId } })
      .then(async response => {
        const result = await response.json();
        if (!response.ok || !Array.isArray(result.demos)) throw new Error(result.error || fallback);
        if (!controller.signal.aborted) {
          setDemos(result.demos);
          setSelected(result.demos[0]?.id ?? "");
        }
      }).catch(error => {
        if (!controller.signal.aborted) setProblem(error instanceof Error ? error.message : fallback);
      });
    return () => controller.abort();
  }, [profileId]);

  function choose(id: string) {
    setSelected(id);
    setEditing(false);
    setConfirm(false);
    setPublishing(false);
    setListen(false);
    setNotice("");
    setProblem("");
  }

  async function present(action: "edit" | "first" | "up" | "down", form?: HTMLFormElement) {
    if (!demo || busy) return;
    setBusy(true);
    setProblem("");
    setNotice("");
    try {
      const headers = new Headers({ "x-nv-profile": profileId, "x-nv-demo": demo.id, "x-nv-action": action });
      if (form) {
        const data = new FormData(form);
        headers.set("x-nv-title", encodeURIComponent(String(data.get("title") ?? "").trim()));
        headers.set("x-nv-category", String(data.get("category") ?? ""));
      } else {
        headers.set("x-nv-order", published.map(item => item.id).join(","));
      }
      const response = await fetch(endpoint, { method: "PATCH", headers });
      if (action === "edit") {
        const updated = await readResult(response);
        if (!updated || updated.id !== demo.id) throw new Error(fallback);
        setDemos(rows => rows?.map(row => row.id === updated.id ? updated : row));
        setEditing(false);
        setNotice("Título y categoría guardados.");
      } else {
        const result = await response.json();
        if (!response.ok || !Array.isArray(result.order)) throw new Error(result.error || fallback);
        const order: string[] = result.order;
        setDemos(rows => rows?.map(row => order.includes(row.id)
          ? { ...row, display_order: order.indexOf(row.id) + 1 } : row));
        setNotice("Orden guardado. La primera demo abre tu ficha.");
      }
    } catch (error) {
      setProblem(error instanceof Error ? error.message : fallback);
    } finally { setBusy(false); }
  }

  async function changeVisibility(action: "publish" | "withdraw") {
    if (!demo || busy) return;
    setBusy(true);
    setProblem("");
    setNotice("");
    try {
      const updated = await readResult(await fetch(endpoint, {
        method: "PATCH", headers: { "x-nv-profile": profileId, "x-nv-demo": demo.id, "x-nv-action": action },
      }));
      if (!updated || updated.id !== demo.id) throw new Error(fallback);
      setDemos(rows => rows?.map(row => row.id === updated.id ? updated : row));
      setNotice(action === "publish" ? "Demo publicada. Recarga la ficha para verla." : "Demo retirada y conservada en privado.");
    } catch (error) {
      setProblem(error instanceof Error ? error.message : fallback);
    } finally { setPublishing(false); setBusy(false); }
  }

  async function save(remove: boolean, form?: HTMLFormElement) {
    if (!demos || busy || (remove && !demo)) return;
    setNotice("");
    setProblem("");
    if (!remove && (!file || !/\.mp3$/i.test(file.name) || !file.size || file.size > pilot.maxBytes)) {
      setProblem("Elige un MP3 de hasta 3 MiB que no esté vacío.");
      return;
    }
    setBusy(true);
    try {
      const headers = new Headers({ "x-nv-profile": profileId });
      if (remove && demo) headers.set("x-nv-demo", demo.id);
      else {
        headers.set("content-type", "audio/mpeg");
        headers.set("x-nv-title", encodeURIComponent(title.trim()));
        headers.set("x-nv-category", String(form?.querySelector("select")?.value ?? "other"));
      }
      const response = await fetch(endpoint, { method: remove ? "DELETE" : "POST", headers,
        body: remove ? null : file });
      const value = await readResult(response);
      if (remove && demo) {
        const remaining = demos.filter(item => item.id !== demo.id);
        setDemos(remaining);
        choose(remaining[0]?.id ?? "");
        setNotice("Se eliminó «" + demo.title + "». El hueco vuelve a estar disponible.");
      } else {
        if (!value) throw new Error(fallback);
        setDemos([...demos, value].sort((a, b) => a.slot - b.slot));
        choose(value.id);
        form?.reset();
        setFile(null);
        setTitle("");
        setNotice("Demo guardada en privado.");
      }
    } catch (error) {
      setProblem(error instanceof Error ? error.message : fallback);
    } finally { setBusy(false); }
  }

  return (
    <section id="mi-demo" className="nv-sheet" aria-busy={busy}>
      <h2><Icon name="mic" />Mis demos de voz
        {demos && <span className="nv-count">{demos.length} de {demoLimit}</span>}
      </h2>
      {!demos && !problem && <p role="status">Consultando tus demos…</p>}
      {demos && <>
        <p>Elige una toma para escucharla o gestionar su privacidad. Cada nueva demo empieza en privado.</p>
        <div className="nv-library" role="group" aria-label="Tus demos">
          {[...published, ...demos.filter(row => row.status !== "published")].map(item => (
            <button type="button" key={item.id} disabled={busy} aria-pressed={selected === item.id}
              onClick={() => choose(item.id)}>
              {published[0]?.id === item.id && <small className="nv-star">★ Principal</small>}
              <strong>{item.title}</strong>
              <span>{categoryName(item.category)}</span>
              <span>{item.status === "published" ? (visible ? "Publicada" : "Oculta por perfil privado")
                : item.status === "private" ? "Privada" : item.status === "pending" ? "Reserva" : "Eliminando"}
                {" · "}{(item.duration_ms / 1000).toFixed(1)} s</span>
            </button>
          ))}
          {demos.length < demoLimit && <button type="button" disabled={busy} aria-pressed={!selected}
            onClick={() => choose("")}>＋ Añadir demo</button>}
        </div>
        {demos.length === demoLimit && <p>Biblioteca completa. Para liberar un hueco, elimina una toma privada.</p>}
      </>}
      {demos && <AudioStudio profileId={profileId} busy={busy} full={demos.length>=demoLimit}
        onClip={clip=>{
          choose("");
          resetInput(n=>n+1);
          setFile(clip);
          setNotice("Recorte preparado. Revisa el título y la categoría y guarda la demo privada.");
          requestAnimationFrame(()=>document.querySelector<HTMLInputElement>("#nv-demo-title")?.focus());
        }} />}
      {demos && demos.length < demoLimit && (
        <form hidden={Boolean(selected)} className="nv-try" onSubmit={event => { event.preventDefault(); const form = event.currentTarget; void save(false, form); }}>
          <div className="nv-fields">
            <label>Título<input id="nv-demo-title" required maxLength={100} disabled={busy} placeholder="Ej. Narración · Bosque"
              value={title} onChange={event => setTitle(event.target.value)} /></label>
            <Category value="other" busy={busy} />
            <label>{file ? "Cambiar MP3" : "MP3 · 30 segundos · 3 MiB como máximo"}<input key={sourceKey} type="file" disabled={busy}
              accept=".mp3,audio/mpeg" onChange={event => {
                const next=event.target.files?.[0];
                if (next) {setFile(next);setNotice("");setProblem("");}
              }} /></label>
          </div>
          {file && <p className="mb-3">MP3 seleccionado · <strong>{file.name}</strong></p>}
          <button type="submit" className="nv-action disabled:opacity-50" disabled={busy || !title.trim() || !file}>
            {busy ? "Comprobando y guardando…" : "Guardar demo privada"}
          </button>
        </form>
      )}
      {demo && (
        <div className="nv-try">
          {demo.status === "published" && <p>{visible ? "Visible para usuarios con sesión."
            : "Volverá a aparecer al hacer público tu perfil. Retírala para mantenerla privada."}</p>}
          <p><strong>{demo.title}</strong> · {(demo.duration_ms / 1000).toFixed(2)} s · {(demo.size_bytes / 1048576).toFixed(2)} MiB</p>
          {editing ? (
            <form key={demo.id} onSubmit={event => {
              event.preventDefault();
              void present("edit", event.currentTarget);
            }}>
              <div className="nv-fields">
                <label>Título<input name="title" defaultValue={demo.title} maxLength={100} required disabled={busy} /></label>
                <Category value={demo.category} busy={busy} />
              </div>
              <div className="nv-actions">
                <button type="submit" className="nv-action" disabled={busy}>Guardar cambios</button>
                <button type="button" disabled={busy} onClick={() => setEditing(false)}>Cancelar</button>
              </div>
            </form>
          ) : !confirm && !publishing && ["private", "published"].includes(demo.status) && (
            <div className="nv-tools">
              <button type="button" disabled={busy} onClick={() => { setEditing(true); setNotice(""); }}>Editar datos</button>
              {position > 0 && <button type="button" disabled={busy} onClick={() => present("first")}>★ Hacer principal</button>}
              {position >= 0 && published.length > 1 && <>
                <button type="button" disabled={busy || position === 0} onClick={() => present("up")}>↑ Subir</button>
                <button type="button" disabled={busy || position === published.length - 1} onClick={() => present("down")}>↓ Bajar</button>
              </>}
            </div>
          )}
          {["private", "published"].includes(demo.status) && (listen
            ? <Playback key={demo.id} profileId={profileId} demo={demo} />
            : <button className="nv-action mt-4" type="button" onClick={() => setListen(true)}>Cargar reproductor</button>)}
          {demo.status === "pending" && <p>Reserva en curso. Si la subida falló, podrás liberarla tras diez minutos.</p>}
          {demo.status === "deleting" && <p>Eliminación incompleta. Puedes reintentarla.</p>}
          {!editing && demo.status === "published" && <div className="nv-actions">
            <button type="button" className="nv-outline" disabled={busy}
              onClick={() => changeVisibility("withdraw")}>Retirar de mi perfil</button>
          </div>}
          {!editing && demo.status === "private" && !confirm && (
            !visible ? <p>Para publicar, cambia la visibilidad a Público y guarda tu perfil primero.</p>
              : <div className="nv-actions">
                {publishing ? <>
                  <p className="w-full">Se compartirá con usuarios registrados. Publica solo audio autorizado.
                    Quien lo escuche podría conservar una copia.</p>
                  <button type="button" disabled={busy} onClick={() => setPublishing(false)}>Cancelar</button>
                  <button type="button" className="nv-action" disabled={busy}
                    onClick={() => changeVisibility("publish")}>Confirmar publicación</button>
                </> : <button type="button" disabled={busy} className="nv-action"
                  onClick={() => { setNotice(""); setPublishing(true); }}>Publicar en mi perfil</button>}
              </div>
          )}
          {!editing && demo.status !== "published" && (!publishing || !visible) && <div className="nv-actions">
            {confirm ? <>
              <span className="w-full">Se eliminará «{demo.title}» de NextVoice. ¿Continuar?</span>
              <button type="button" disabled={busy} onClick={() => setConfirm(false)}>Cancelar</button>
              <button type="button" className="text-red-300" disabled={busy} onClick={() => save(true)}>
                {busy ? "Eliminando…" : "Sí, eliminar"}
              </button>
            </> : <button type="button" disabled={busy} onClick={() => setConfirm(true)}>
              {demo.status === "private" ? "Eliminar demo" : "Limpiar reserva"}
            </button>}
          </div>}
        </div>
      )}
      {notice && <p role="status">{notice}</p>}
      {problem && <p role="alert">{problem}</p>}
    </section>
  );
}
