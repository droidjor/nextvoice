"use client";

import Picture from "@/features/identity/Picture";
import MessageControls from "./MessageControls";
import { replyKey } from "./enterKey";
import { firstPending, readingStart } from "./reading";
import { MailBadge, useReading } from "./Unread";
import { followLatest, watchThread } from "./autoRefresh";
import { Fragment, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { draftInfo } from "./firstContact";
import { canAct, sections, stages, type Item, type Line } from "./inboxState";

type Props = { viewer: string; initial: Item[] | null };
type Action = "list" | "open" | "reply" | "accept" | "decline" | "block";
const stamp = new Intl.DateTimeFormat("es-ES", {
  timeZone: "Europe/Madrid", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
});

export default function Inbox({ viewer, initial }: Props) {
  const [items, setItems] = useState(initial ?? []);
  const [current, setCurrent] = useState<Item | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [boundary, setBoundary] = useState<string | null>(null);
  const marker = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState(initial ? "" : "No se pudo cargar la bandeja. Pulsa Actualizar.");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const end = useRef<HTMLDivElement>(null);
  const info = draftInfo("direct", draft);

  const thread = current?.id;
  const revision = useRef(0);
  const log = useRef<HTMLDivElement>(null);
  const refreshCounts = useReading(log, current?.state === "active" ? thread : undefined);
  const [delayed, setDelayed] = useState(false);

  useEffect(() => {
    if (!thread || busy) return;
    return watchThread(document, async signal => {
      if (lock.current) return;
      const version = revision.current;
      const { data, error, status } = await createClient().rpc("nv_inbox", {
        p_viewer: viewer, p_action: "open", p_thread: thread, p_body: "",
      }).abortSignal(signal);
      if (signal.aborted || lock.current || version !== revision.current) return;
      if (status === 401 || status === 403 || data?.status === "unavailable") {
        setCurrent(null);
        setLines([]);
        setItems([]);
        setDraft("");
        setDelayed(false);
        setNotice("La conversación ya no está disponible. Actualiza la bandeja.");
        return;
      }
      if (error || data?.status !== "ok" || !Array.isArray(data.messages)
        || !Object.hasOwn(stages, data.state)) throw new Error();
      setDelayed(false);
      const next: Line[] = data.messages;
      const box = log.current;
      const follow = box && followLatest(box);
      setCurrent(old => old?.id === thread && old.state !== data.state
        ? { ...old, state: data.state } : old);
      setBoundary(old => readingStart(next, old));
      const first = firstPending(next);
      setLines(old => old.length === next.length && old.every((line, i) =>
        line.id === next[i].id && line.unread === next[i].unread)
        ? old : next);
      if (follow) requestAnimationFrame(() => {
        if (box && box === log.current && version === revision.current && !document.hidden) {
          if (first && marker.current?.dataset.start === first) {
            box.scrollTop += marker.current.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
          } else {
            box.scrollTop = box.scrollHeight;
          }
        }
      });
    }, () => {
      if (!lock.current) setDelayed(true);
    });
  }, [thread, viewer, busy]);

  async function run(action: Action, row = current) {
    if (lock.current || (action !== "list" && !row)) return;
    if (action !== "list" && action !== "open" && (!row || !canAct(row.state, action))) return;
    if (action === "reply" && !info.valid) return;
    if (action === "decline" && !window.confirm("¿Rechazar la solicitud? Podrás recuperarla desde Mensajes → Privacidad.")) return;
    if (action === "block" && !window.confirm("¿Bloquear este contacto? El hilo se ocultará para ambos. Podrás desbloquearlo desde Mensajes → Privacidad.")) return;
    revision.current += 1;
    lock.current = true;
    setDelayed(false);
    setBusy(true);
    setNotice("");
    let saved = false;
    try {
      const db = createClient();
      async function call(op: Action) {
        const { data, error } = await db.rpc("nv_inbox", {
          p_viewer: viewer, p_action: op, p_thread: op === "list" ? null : row?.id,
          p_body: op === "reply" ? info.body : "",
        });
        if (error || data?.status !== "ok") throw new Error(data?.status === "limited" ? "limited" : "failed");
        return data;
      }
      if (action !== "open" && action !== "list") {
        await call(action);
        saved = true;
        if (action === "accept" || action === "reply") void refreshCounts();
        setDraft("");
      }
      if (action === "list" || action === "decline" || action === "block") {
        setCurrent(null);
        setLines([]);
        setDraft("");
        const data = await call("list");
        setItems(data.items);
        void refreshCounts();
        if (saved) setNotice(action === "block" ? "Contacto bloqueado." : "Solicitud rechazada.");
      } else if (row) {
        const data = await call("open");
        if (row.id !== current?.id) setDraft("");
        setCurrent({ ...row, state: data.state });
        const messages: Line[] = data.messages;
        setLines(messages);
        const first = firstPending(messages);
        const entering = row.id !== current?.id || action === "accept";
        setBoundary(old => entering ? first : readingStart(messages, old));
        if (entering || action === "reply") requestAnimationFrame(() => {
          if (entering && first && marker.current) {
            marker.current.scrollIntoView({ block: "center" });
          } else {
            end.current?.scrollIntoView({ block: "nearest" });
          }
        });
      }
    } catch (error) {
      if (error instanceof Error && error.message === "limited") {
        setNotice("Has alcanzado el límite de envíos. Inténtalo más tarde.");
      } else {
        setCurrent(null);
        setItems([]);
        setLines([]);
        setDraft("");
        setNotice(saved ? "Cambio guardado. Actualiza para verlo." :
          "No se pudo confirmar la operación. Actualiza la bandeja y revisa el hilo antes de repetirla.");
      }
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return <section className="nv-inbox">
    <div className="nv-mail-bar">
      <button type="button" disabled={busy} className="nv-outline" hidden={!current}
        onClick={() => run("list")}>← Volver</button>
      <h1>{current && <Picture alias={current.alias} />}{current ? current.alias : "Mensajes"}</h1>
      <div className="nv-mail-tools">
        {!current && <MessageControls viewer={viewer} disabled={busy} onReturn={() => void run("list")} />}
        <button type="button" disabled={busy} className="nv-outline"
          onClick={() => run(current ? "open" : "list")}>Actualizar</button>
      </div>
    </div>
    <div role="status">{busy ? "Un momento…" : delayed ? "Conexión interrumpida. Reintentando…" : notice}</div>
    {!current ? <>
      {!items.length && !notice && !busy && <div className="nv-sheet">Todavía no tienes mensajes.</div>}
      {sections(items).map(group => <section key={group.title}>
        <h2>{group.title} · {group.rows.length}</h2>
        {group.rows.map(row => <button key={row.id} type="button" disabled={busy}
          className="nv-mail-row" onClick={() => run("open", row)}>
          <strong><Picture alias={row.alias} />{row.alias} <MailBadge thread={row.id} /></strong><time>{stamp.format(new Date(row.at))}</time>
          <span>{row.last}</span>
        </button>)}
      </section>)}
    </> : <div className="nv-sheet">
      <div className="nv-mail-bar"><strong>{stages[current.state]}</strong>
        <button type="button" disabled={busy} onClick={() => run("block")}>Bloquear</button></div>
      <div ref={log} className="nv-mail-log" role="log" aria-label="Historial">
        {lines.map(line => <Fragment key={line.id}>
          {line.id === boundary && <div ref={marker} className="nv-reading-start" data-start={line.id}>
            Mensajes nuevos
          </div>}
          <article data-line={line.id} data-mine={line.mine}>
          <small>{line.mine ? "Tú" : current.alias} · {stamp.format(new Date(line.at))}</small>
          <div>{line.text}</div>
          </article>
        </Fragment>)}
        <div ref={end} />
      </div>
      {current.state === "incoming" && <div className="nv-mail-bar">
        <button type="button" disabled={busy} className="nv-outline" onClick={() => run("decline")}>Rechazar</button>
        <button type="button" disabled={busy} className="nv-action" onClick={() => run("accept")}>Aceptar solicitud</button>
      </div>}
      {current.state === "outgoing" && <p>Solicitud enviada. Pendiente de aceptación.</p>}
      {current.state === "active" && <>
        <textarea readOnly={busy} value={draft} rows={3} aria-label="Respuesta"
          aria-describedby="nv-enter-tip"
          onKeyDown={event => {
            const desktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
            const action = replyKey(event.nativeEvent, desktop, !busy && info.valid);
            if (action === "native") return;
            event.preventDefault();
            if (action === "send") void run("reply");
          }}
          onChange={event => setDraft(event.target.value)} placeholder="Escribe una respuesta…" />
        <div className="nv-mail-bar"><span>{info.length} / {info.limit}</span>
          <small id="nv-enter-tip">Enter para enviar · Mayús + Enter para otra línea</small>
          <button type="button" className="nv-action" disabled={busy || !info.valid}
            onClick={() => run("reply")}>Enviar</button>
        </div>
      </>}
    </div>}
  </section>;
}
