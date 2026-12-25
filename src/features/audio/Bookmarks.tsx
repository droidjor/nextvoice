"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { bookmarkNotice, changeBookmark } from "./bookmarkState";
import { profileGroups } from "./directoryAudio";

type State = {
  saved: Set<string> | null;
  busy: Set<string>;
  unavailable: boolean;
  toggle: (id: string, desired: boolean, title: string) => void;
};
const Context = createContext<State | null>(null);

export function Bookmarks({ viewer, ids, children, onRemoved }: {
  viewer: string; ids: string[]; children: ReactNode; onRemoved?: (id: string) => void;
}) {
  const [saved, setSaved] = useState<Set<string> | null>(null);
  const [busy, setBusy] = useState(new Set<string>());
  const [problem, setProblem] = useState(false);
  const [notice, setNotice] = useState("");
  const active = useRef(new Set<string>());
  const version = useRef(0);
  const list = ids.join(",");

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
          const { data, error } = await client.from("saved_demos").select("demo_id")
            .eq("owner_id", viewer).in("demo_id", group).abortSignal(signal);
          if (signal.aborted || snapshot !== version.current) return;
          if (error) throw error;
          for (const row of data ?? []) marks.add(row.demo_id);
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
  }, [viewer, list, onRemoved]);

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
      const response = await fetch("/api/guardados", {
        method: desired ? "PUT" : "DELETE", cache: "no-store",
        headers: { "x-nv-profile": viewer, "x-nv-demo": id },
      });
      if (!response.ok) { setNotice(bookmarkNotice(response.status)); return; }
      const result = await response.json();
      if (result.saved !== desired) throw new Error();
      if (onRemoved && !desired) onRemoved(id);
      else setSaved(previous => previous && changeBookmark(previous, id, desired));
      setNotice(desired ? "Guardada en Mi selección · " + title : "Quitada de Mi selección · " + title);
    } catch { setNotice(bookmarkNotice(503)); }
    finally {
      active.current.delete(id);
      setBusy(new Set(active.current));
    }
  }

  return (
    <Context.Provider value={{ saved: onRemoved ? new Set(ids) : saved, busy, unavailable: problem, toggle }}>
      {children}
      <div role="status" aria-live="polite" className="nv-saved-notice">{notice}</div>
      {problem && <p role="status">No se pudieron consultar tus guardados. Recarga para reintentar.</p>}
    </Context.Provider>
  );
}

export function BookmarkButton({ id, title }: { id: string; title: string }) {
  const state = useContext(Context);
  if (!state) return null;
  const marked = state.saved?.has(id) ?? false;
  const waiting = state.busy.has(id) || !state.saved;
  const hint = state.unavailable ? "Guardados no disponibles" : waiting ? "Consultando guardados"
    : marked ? "Quitar de Mi selección" : "Guardar en Mi selección";
  return (
    <button type="button" className="nv-save-demo" disabled={waiting || state.unavailable}
      title={hint} aria-label={"Guardar demo " + title} aria-pressed={marked} aria-busy={waiting}
      onClick={() => state.toggle(id, !marked, title)}>
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"
        fill={marked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
        <path d="M6 3.25h12a1 1 0 0 1 1 1v16.5l-7-4.6-7 4.6V4.25a1 1 0 0 1 1-1Z" />
      </svg>
    </button>
  );
}
