import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { choices, parseControls, type ControlEntry } from "./controls";

type Props = { viewer: string; disabled: boolean; onReturn: () => void };

export default function MessageControls({viewer, disabled, onReturn}: Props) {
  const panel = useRef<HTMLDialogElement>(null);
  const lock = useRef(false);
  const changed = useRef(false);
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<ControlEntry[] | null>(null);
  const [notice, setNotice] = useState("");
  const [selected, setSelected] = useState<ControlEntry | null>(null);

  async function load(entry?: ControlEntry) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setNotice("");
    setSelected(null);
    setRows(null);
    let done = "";
    try {
      const db = createClient();
      if (entry) {
        changed.current = true;
        const choice = choices[entry.kind];
        const action = await db.rpc("nv_message_controls", {
          p_viewer: viewer, p_action: choice.action, p_thread: entry.id,
        }).abortSignal(AbortSignal.timeout(12000));
        if (action.error) throw action.error;
        done = action.data?.status === "ok" ? choice.done :
          "Cambio no disponible. Revisa las preferencias de contacto y el estado de la solicitud.";
      }
      const result = await db.rpc("nv_message_controls", {
        p_viewer: viewer, p_action: "list", p_thread: null,
      }).abortSignal(AbortSignal.timeout(12000));
      const next = parseControls(result.data);
      if (result.error || !next) throw new Error();
      setRows(next);
      setNotice(done);
    } catch {
      setNotice((done || "No se pudo confirmar la operación.") + " Actualiza la lista antes de continuar.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <>
    <button className="nv-outline" type="button" disabled={disabled || busy} aria-haspopup="dialog"
      onClick={() => { panel.current?.showModal(); void load(); }}>Privacidad</button>
    <dialog className="nv-contact nv-message-controls" ref={panel} aria-labelledby="nv-controls-title"
      onCancel={event => { if (lock.current) event.preventDefault(); }}
      onClose={() => {
        setRows(null);
        setSelected(null);
        if (changed.current) onReturn();
        changed.current = false;
      }}>
      <small>MENSAJES</small>
      <h2 id="nv-controls-title">Privacidad</h2>
      <div role="status">{busy ? "Un momento…" : notice}</div>
      {selected ? <>
        <h3>{choices[selected.kind].button} · {selected.alias}</h3>
        <p>{choices[selected.kind].detail} No se enviará ningún mensaje.</p>
        <footer>
          <button type="button" className="nv-outline" onClick={() => setSelected(null)}>Cancelar</button>
          <button type="button" className="nv-action" onClick={() => load(selected)}>
            {choices[selected.kind].button}
          </button>
        </footer>
      </> : <>
        {rows && (["blocked","declined"] as const).map(kind => {
          const group = rows.filter(row => row.kind === kind);
          return <section key={kind}>
            <h3>{choices[kind].title} · {group.length}</h3>
            {!group.length && <div>{kind === "blocked" ? "No has bloqueado a nadie." : "No hay solicitudes rechazadas."}</div>}
            {group.map(row => <div key={row.id} className="nv-mail-bar">
              <strong>{row.alias}</strong>
              <button type="button" className="nv-outline" onClick={() => { setNotice(""); setSelected(row); }}>
                {choices[kind].button}
              </button>
            </div>)}
          </section>;
        })}
        <footer>
          {!rows && !busy && <button type="button" className="nv-outline" onClick={() => load()}>Actualizar</button>}
          <button type="button" className="nv-outline" disabled={busy} onClick={() => panel.current?.close()}>Cerrar</button>
        </footer>
      </>}
    </dialog>
  </>;
}
