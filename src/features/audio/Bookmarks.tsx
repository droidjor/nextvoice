"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import QuickSave from "@/features/casting/QuickSave";
import { removalWarning, type Choice } from "@/features/casting/folders";
import { createClient } from "@/lib/supabase/client";
import { bookmarkNotice, changeBookmark } from "./bookmarkState";
import { profileGroups } from "./directoryAudio";

type State = {
  choose: (item: Choice) => void;
  saved: Set<string> | null;
  busy: Set<string>;
  unavailable: boolean;
  toggle: (id: string, desired: boolean, title: string) => void;
};
const Context = createContext<State | null>(null);
const PeopleContext = createContext<State | null>(null);

export function Bookmarks({ viewer, ids, children, onRemoved, professional = false }: {
  viewer: string; ids: string[]; professional?: boolean; children: ReactNode; onRemoved?: (id: string) => void;
}) {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [saved, setSaved] = useState<Set<string> | null>(null);
  const [busy, setBusy] = useState(new Set<string>());
  const [problem, setProblem] = useState(false);
  const [notice, setNotice] = useState("");
  const active = useRef(new Set<string>());
  const version = useRef(0);
  const list = ids.join(",");
  const Provider = professional ? PeopleContext.Provider : Context.Provider;

  useEffect(() => {
    if (onRemoved || !viewer || !list) return;
    let controller: AbortController | undefined;
    async function refresh() {
      if (active.current.size) return;
      controller?.abort();
      controller = new AbortController();
      const { signal } = controller;
      const snapshot = version.current;
      try {
        const client = createClient();
        const marks = new Set<string>();
        for (const group of profileGroups(list.split(","))) {
          if (professional) {
            const { data, error } = await client.from("saved_professionals").select("professional_id")
              .eq("owner_id", viewer).in("professional_id", group).abortSignal(signal);
            if (error) throw error;
            for (const row of data ?? []) marks.add(row.professional_id);
          } else {
            const { data, error } = await client.from("saved_demos").select("demo_id")
              .eq("owner_id", viewer).in("demo_id", group).abortSignal(signal);
            if (error) throw error;
            for (const row of data ?? []) marks.add(row.demo_id);
          }
          if (signal.aborted || snapshot !== version.current) return;
        }
        setSaved(marks);
        setProblem(false);
      } catch {
        if (!signal.aborted && snapshot === version.current) setProblem(true);
      }
    }
    void refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      controller?.abort();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [viewer, list, onRemoved, professional]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function toggle(id: string, desired: boolean, title: string) {
    if ((!saved && !onRemoved) || problem || active.current.has(id)) return;
    active.current.add(id);
    version.current++;
    setBusy(new Set(active.current));
    setNotice("");
    try {
      if (!desired) {
        const impact = await createClient().from("casting_items").select("id", { count:"exact", head:true })
          .eq("owner_id", viewer).eq(professional ? "professional_id" : "demo_id", id);
        if (impact.error || impact.count === null) {
          setNotice("No se pudieron comprobar las carpetas. El favorito se conserva.");
          return;
        }
        const warning = removalWarning(impact.count);
        if (warning && !window.confirm(warning)) return;
      }
      const response = await fetch("/api/guardados", {
        method: desired ? "PUT" : "DELETE", cache: "no-store",
        headers: { "x-nv-profile": viewer, [professional ? "x-nv-professional" : "x-nv-demo"]: id },
      });
      if (!response.ok) { setNotice(professional && response.status === 409 ? "Perfil no disponible. Recarga la página." : bookmarkNotice(response.status)); return; }
      const result = await response.json();
      if (result.saved !== desired) throw new Error();
      if (onRemoved && !desired) onRemoved(id);
      else setSaved(previous => previous && changeBookmark(previous, id, desired));
      const message = professional ? (desired ? "Perfil guardado" : "Perfil quitado de Mi selección")
        : (desired ? "Guardada en Mi selección" : "Quitada de Mi selección");
      setNotice(message + " · " + title);
    } catch { setNotice(bookmarkNotice(503)); }
    finally {
      active.current.delete(id);
      setBusy(new Set(active.current));
    }
  }

  return (
    <Provider value={{ saved: onRemoved ? new Set(ids) : saved, busy, unavailable: problem, toggle, choose:setChoice }}>
      {children}
      {choice && <QuickSave viewer={viewer} item={choice} saved={Boolean(onRemoved || saved?.has(choice.id))}
        close={folder => {
          if (folder) {
            version.current++;
            setSaved(old => old && changeBookmark(old, choice.id, true));
            setNotice("Guardado en " + folder);
          }
          setChoice(null);
        }} />}
      <div role="status" aria-live="polite" className="nv-saved-notice">{notice}</div>
      {problem && <p role="status">No se pudieron consultar tus {professional ? "perfiles" : "audios"} guardados. Recarga para reintentar.</p>}
    </Provider>
  );
}

export function BookmarkButton({ id, title, professional = false, missing = false }: { id: string; title: string; professional?: boolean; missing?: boolean }) {
  const state = useContext(professional ? PeopleContext : Context);
  if (!state) return null;
  const marked = state.saved?.has(id) ?? false;
  const waiting = state.busy.has(id) || !state.saved;
  const hint = state.unavailable ? "Guardados no disponibles" : waiting ? "Consultando guardados"
    : marked ? "Quitar de Mi selección" : "Guardar en Mi selección";
  return <>
    <button type="button" className={professional ? "nv-person-mark" : "nv-save-demo"} disabled={waiting || state.unavailable}
      title={hint} aria-label={(professional ? "Guardar perfil de " : "Guardar demo ") + title} aria-pressed={marked} aria-busy={waiting}
      onClick={() => state.toggle(id, !marked, title)}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
        fill={marked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M6 3.25h12a1 1 0 0 1 1 1v16.5l-7-4.6-7 4.6V4.25a1 1 0 0 1 1-1Z" />
      </svg>
      {professional && <span>{marked ? "Perfil guardado" : "Guardar perfil"}</span>}
    </button>
    {!missing && <button type="button" className="nv-folder-shortcut" disabled={waiting || state.unavailable}
      title="Guardar en carpeta" aria-haspopup="dialog"
      aria-label={"Guardar en carpeta · " + (professional ? "perfil " : "demo ") + title}
      onClick={() => state.choose({id,title,professional})}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 19V5a1 1 0 0 1 1-1h6l2 3h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z M9 13h6m-3-3v6" />
      </svg>
    </button>}
  </>;
}
