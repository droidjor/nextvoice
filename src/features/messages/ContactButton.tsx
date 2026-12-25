"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { draftInfo, notices, previewOf } from "./firstContact";

type Props = { viewer: string; target: string; name: string };

export default function ContactButton({ viewer, target, name }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const [preview, setPreview] = useState<ReturnType<typeof previewOf>>(null);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const info = draftInfo(preview?.mode ?? "", draft);
  const request = preview?.mode === "request";

  async function contact(send: boolean) {
    if (lock.current || (send && (!preview || !info.valid))) return;
    if (!send) {
      dialog.current?.showModal();
      setPreview(null);
    }
    lock.current = true;
    setBusy(true);
    setNotice("");
    try {
      const { data, error } = await createClient().rpc("nv_first_contact", {
        p_viewer: viewer, p_target: target, p_mode: send ? preview?.mode : "preview",
        p_alias: send ? preview?.alias : "", p_body: send ? info.body : "",
      });
      if (error) throw error;
      const next = send ? null : previewOf(data);
      if (next) {
        setPreview(next);
        return;
      }
      const message = notices.get(data?.mode);
      if (!message) throw new Error();
      if (data.mode !== "invalid") setPreview(null);
      if (["sent_request", "sent_direct", "existing", "pending"].includes(data.mode)) setDraft("");
      setNotice(message);
    } catch {
      setPreview(null);
      setNotice(send ? "No se pudo confirmar el envío. Vuelve a abrir Contactar para comprobarlo."
        : "No se pudo consultar el contacto. Comprueba tu sesión y vuelve a intentarlo.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <>
    <button type="button" className="nv-action" aria-haspopup="dialog" disabled={busy}
      onClick={() => contact(false)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3" />
        <path d="m3 7 9 6 9-6" /></svg>Contactar
    </button>
    <dialog ref={dialog} className="nv-contact" aria-labelledby="nv-contact-name">
      <small>MENSAJE PRIVADO</small>
      <h2 id="nv-contact-name">Para {name}</h2>
      {preview && <>
        <div>Verá tu usuario <strong>{preview.alias}</strong> y tu mensaje.
          {request && " Tendrá que aceptar la solicitud para continuar."}</div>
        <label htmlFor="nv-first-text">{request ? "Presentación" : "Mensaje"}</label>
        <textarea id="nv-first-text" value={draft} rows={5} disabled={busy}
          aria-describedby="nv-count" placeholder="Hola, he escuchado tu demo y…"
          onChange={event => setDraft(event.target.value)} />
        <div id="nv-count">{info.length > info.limit && "Acorta el mensaje · "}{info.length} / {info.limit}</div>
      </>}
      <div role="status">{busy ? (preview ? "Enviando…" : "Consultando…") : notice}</div>
      <footer>
        <button type="button" className="nv-outline" onClick={() => dialog.current?.close()}>Cerrar</button>
        {preview && <button className="nv-action" type="button" disabled={busy || !info.valid}
          onClick={() => contact(true)}>{request ? "Enviar solicitud" : "Enviar mensaje"}</button>}
      </footer>
    </dialog>
  </>;
}
