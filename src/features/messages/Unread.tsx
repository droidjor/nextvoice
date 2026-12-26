"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState,
  type ReactNode, type RefObject } from "react";
import { createClient } from "@/lib/supabase/client";
import { watchThread } from "./autoRefresh";
import { badgeText, isShown, parseSummary, readyToRead, type Summary } from "./reading";

const empty: Summary = { counts: {}, requests: 0 };
type Update = (thread?: string, ids?: string[], signal?: AbortSignal) => Promise<boolean>;
const Context = createContext<{ summary: Summary; update: Update }>({
  summary: empty, update: async () => false,
});

export function UnreadProvider({ viewer, children }: {viewer: string; children: ReactNode}) {
  const [summary, setSummary] = useState(empty);
  const sequence = useRef(0);
  const update = useCallback<Update>(async (thread, ids, signal) => {
    if (document.hidden || signal?.aborted) return false;
    const token = ++sequence.current;
    try {
      const query = createClient().rpc("nv_unread", {
        p_viewer: viewer, p_thread: thread ?? null, p_seen: ids ?? [],
      });
      const { data, error, status } = await query.abortSignal(signal ?? AbortSignal.timeout(12000));
      if (signal?.aborted) return false;
      const parsed = error ? null : parseSummary(data);
      if (token === sequence.current) {
        if (parsed) setSummary(parsed);
        else if (status === 401 || status === 403 || data?.status === "unavailable") setSummary(empty);
      }
      return parsed !== null;
    } catch {
      return false;
    }
  }, [viewer]);

  useEffect(() => watchThread(document, async signal => {
    if (!await update(undefined, undefined, signal)) throw new Error();
  }, () => {}, 12000, true), [update]);

  return <Context.Provider value={{ summary, update }}>{children}</Context.Provider>;
}

export function MailBadge({ thread }: {thread?: string}) {
  const { summary } = useContext(Context);
  const count = thread ? summary.counts[thread] ?? 0 :
    Object.values(summary.counts).reduce((a,b) => a+b, 0);
  const requests = thread ? 0 : summary.requests;
  if (!count && !requests) return null;
  const label = [count && (count === 1 ? "1 mensaje sin leer" : count + " mensajes sin leer"),
    requests && (requests === 1 ? "1 solicitud pendiente" : requests + " solicitudes pendientes")]
    .filter(Boolean).join(" · ");
  return <span className={thread ? "nv-unread" : "nv-unread nv-unread-nav"}
    role="img" aria-label={label} title={label}>{badgeText(count) || "•"}</span>;
}

export function useReading(log: RefObject<HTMLDivElement | null>, thread?: string) {
  const { update } = useContext(Context);
  useEffect(() => {
    if (!thread) return;
    const seen = new Set<string>();
    const controller = new AbortController();
    let pending = false;
    let retry = 0;
    async function check() {
      const box = log.current;
      if (!box || pending || document.hidden || !thread || Date.now() < retry) return;
      const bounds = box.getBoundingClientRect();
      const header = document.querySelector(".nv-top")?.getBoundingClientRect();
      const nav = document.querySelector(".nv-nav")?.getBoundingClientRect();
      const top = Math.max(bounds.top, header?.bottom ?? 0, 0);
      const bottom = Math.min(bounds.bottom, window.innerHeight,
        nav && nav.top > top ? nav.top : window.innerHeight);
      if (bottom - top < 42) return;
      const rows = Array.from(box.querySelectorAll<HTMLElement>("article[data-line]"), node => ({
        id: node.dataset.line ?? "", mine: node.dataset.mine !== "false",
        visible: isShown(node.getBoundingClientRect(), top, bottom),
      }));
      const ids = readyToRead(document.hidden, true, seen, rows);
      if (!ids.length) return;
      pending = true;
      if (await update(thread, ids, AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]))) ids.forEach(id => seen.add(id));
      else retry = Date.now() + 12000;
      pending = false;
    }
    const timer = window.setInterval(check, 800);
    return () => { window.clearInterval(timer); controller.abort(); };
  }, [thread, log, update]);
  return update;
}
