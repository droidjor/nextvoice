"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { pilot } from "./pilot";

type Demo = { id: string; title: string; size_bytes: number; duration_ms: number; status: string };
const endpoint = "/api/mi-demo";
const fallback = "No se pudo completar la operación. Recarga la página para comprobar el estado.";

async function readResult(response: Response): Promise<Demo | null> {
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || fallback);
  return result.demo;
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
  const [demo, setDemo] = useState<Demo | null>();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [problem, setProblem] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [listen, setListen] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { cache: "no-store", signal: controller.signal, headers: { "x-nv-profile": profileId } })
      .then(readResult).then(value => {
        if (!controller.signal.aborted) setDemo(value);
      }).catch(error => {
        if (!controller.signal.aborted) setProblem(error instanceof Error ? error.message : fallback);
      });
    return () => controller.abort();
  }, [profileId]);

  async function changeVisibility(action: "publish" | "withdraw") {
    if (!demo || busy) return;
    setBusy(true);
    setProblem("");
    setNotice("");
    try {
      const updated = await readResult(await fetch(endpoint, {
        method: "PATCH", headers: { "x-nv-profile": profileId, "x-nv-demo": demo.id, "x-nv-action": action },
      }));
      setDemo(updated);
      setNotice(action === "publish" ? "Demo publicada. Recarga la ficha para verla." : "Demo retirada y conservada en privado.");
    } catch (error) {
      setProblem(error instanceof Error ? error.message : fallback);
    } finally { setPublishing(false); setBusy(false); }
  }

  async function save(remove: boolean) {
    if (busy || (remove && !demo)) return;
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
      }
      const response = await fetch(endpoint, { method: remove ? "DELETE" : "POST", headers,
        body: remove ? null : file });
      const value = await readResult(response);
      setDemo(value);
      setConfirm(false);
      setListen(false);
      setFile(null);
      setTitle("");
      setNotice(remove ? "Reserva liberada. Tu archivo original sigue en el dispositivo." : "Demo guardada en privado.");
    } catch (error) {
      setProblem(error instanceof Error ? error.message : fallback);
    } finally { setBusy(false); }
  }

  return (
    <section id="mi-demo" className="nv-sheet" aria-busy={busy}>
      <h2><Icon name="mic" />Mi demo de voz</h2>
      <p>{demo?.status === "published"
        ? visible ? "Publicada · Las personas con sesión pueden escucharla en tu ficha."
          : "Oculta por perfil privado. Volverá a aparecer al hacer público el perfil. Retírala para mantenerla privada."
        : "Privada · Solo tú puedes escucharla. Guardar la demo no la publica."}</p>
      {demo === undefined && !problem && <p role="status">Consultando tu demo…</p>}
      {demo === null && (
        <form className="nv-try" onSubmit={event => { event.preventDefault(); void save(false); }}>
          <div className="nv-fields">
            <label>Título<input required maxLength={100} disabled={busy} placeholder="Ej. Narración · Bosque"
              value={title} onChange={event => setTitle(event.target.value)} /></label>
            <label>MP3 · 30 segundos · 3 MiB como máximo<input required type="file" disabled={busy}
              accept=".mp3,audio/mpeg" onChange={event => setFile(event.target.files?.[0] ?? null)} /></label>
          </div>
          <button type="submit" className="nv-action disabled:opacity-50" disabled={busy || !title.trim() || !file}>
            {busy ? "Comprobando y guardando…" : "Guardar demo privada"}
          </button>
        </form>
      )}
      {demo && (
        <div className="nv-try">
          <p><strong>{demo.title}</strong> · {(demo.duration_ms / 1000).toFixed(2)} s · {(demo.size_bytes / 1048576).toFixed(2)} MiB</p>
          {["private", "published"].includes(demo.status) && (listen
            ? <Playback key={demo.id} profileId={profileId} demo={demo} />
            : <button className="nv-action mt-4" type="button" onClick={() => setListen(true)}>Cargar reproductor</button>)}
          {demo.status === "pending" && <p>Reserva en curso. Si la subida falló, podrás liberarla tras diez minutos.</p>}
          {demo.status === "deleting" && <p>Eliminación incompleta. Puedes reintentarla.</p>}
          {demo.status === "published" && <div className="nv-actions">
            <button type="button" className="nv-outline" disabled={busy}
              onClick={() => changeVisibility("withdraw")}>Retirar de mi perfil</button>
          </div>}
          {demo.status === "private" && !confirm && (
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
          {demo.status !== "published" && (!publishing || !visible) && <div className="nv-actions">
            {confirm ? <>
              <span className="w-full">Se eliminará la copia de NextVoice. ¿Continuar?</span>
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
