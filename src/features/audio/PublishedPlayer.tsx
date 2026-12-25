"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookmarkButton } from "./Bookmarks";
import { categoryName } from "./presentation";
import { progressPercent, wavePath, type PublicDemo } from "./publication";

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

async function waveform(bytes: ArrayBuffer) {
  const decoder = new OfflineAudioContext(1, 1, 16000);
  const buffer = await decoder.decodeAudioData(bytes);
  return buffer.getChannelData(0);
}

type PlayerProps = {
  demo: PublicDemo;
  primary?: boolean;
  claimAudio?: (stop: () => void) => () => void;
};

export default function PublishedPlayer({ demo, primary = false, claimAudio }: PlayerProps) {
  const release = useRef<(() => void) | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const pending = useRef<AbortController | null>(null);
  const timeline = useRef<HTMLDivElement>(null);
  const [samples, setSamples] = useState<Float32Array | null>(null);
  const [width, setWidth] = useState(400);
  const path = useMemo(() => samples ? wavePath(samples, width) : "", [samples, width]);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [message, setMessage] = useState("");
  const [duration, setDuration] = useState(demo.duration_ms / 1000);

  useEffect(() => {
    const player = audio.current;
    const track = timeline.current;
    if (!player || !track) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry.contentRect.width > 0) setWidth(Math.max(1, Math.round(entry.contentRect.width)));
    });
    observer.observe(track);

    // La animación lee el reloj del audio sin renderizar React en cada fotograma.
    let frame = 0;
    const paint = () => {
      const percent = progressPercent(player.currentTime, player.duration);
      track.style.setProperty("--nv-progress", percent + "%");
    };
    const tick = () => {
      paint();
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      paint();
    };
    const start = () => {
      cancelAnimationFrame(frame);
      tick();
    };
    const stops = ["pause", "ended", "error", "waiting", "emptied"];
    const sync = ["timeupdate", "seeking", "seeked", "loadedmetadata"];
    player.addEventListener("playing", start);
    stops.forEach(name => player.addEventListener(name, stop));
    sync.forEach(name => player.addEventListener(name, paint));
    return () => {
      release.current?.();
      observer.disconnect();
      cancelAnimationFrame(frame);
      player.removeEventListener("playing", start);
      stops.forEach(name => player.removeEventListener(name, stop));
      sync.forEach(name => player.removeEventListener(name, paint));
      pending.current?.abort();
      if (player) {
        player.pause();
        if (player.src) URL.revokeObjectURL(player.src);
        player.removeAttribute("src");
      }
    };
  }, []);

  async function toggle() {
    const player = audio.current;
    if (!player || loading) return;
    if (!player.paused) { player.pause(); return; }
    setMessage("");
    if (!player.src || player.ended || player.error) {
      pending.current?.abort();
      release.current?.();
      const controller = new AbortController();
      if (claimAudio) {
        release.current = claimAudio(() => {
          controller.abort();
          player.pause();
          if (player.src) URL.revokeObjectURL(player.src);
          player.removeAttribute("src");
          player.load();
          setLoading(false);
          setPlaying(false);
          setMessage("");
          setSamples(null);
          setPosition(0);
        });
      }
      pending.current = controller;
      setLoading(true);
      try {
        const response = await fetch("/api/escuchar", {
          cache: "no-store", headers: { "x-nv-demo": demo.id }, signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        if (!response.ok || response.headers.get("content-type") !== "audio/mpeg") {
          setMessage(response.status === 401 ? "Inicia sesión para escuchar." : "Demo no disponible. Recarga la página.");
          return;
        }
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        if (player.src) URL.revokeObjectURL(player.src);
        player.src = URL.createObjectURL(blob);
        setPosition(0);
        void blob.arrayBuffer().then(waveform).then(values => {
          if (!controller.signal.aborted) setSamples(values);
        }).catch(() => { /* Sin decodificador visual se conserva la barra de progreso. */ });
      } catch {
        if (!controller.signal.aborted) setMessage("No se pudo cargar el audio. Vuelve a intentarlo.");
        return;
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    const request = pending.current;
    try { await player.play(); }
    catch { if (!request?.signal.aborted) setMessage("Pulsa de nuevo para reproducir."); }
  }

  const compact = Boolean(claimAudio && !path && !playing && position === 0);
  return (
    <section className="nv-track" aria-label={demo.title}>
      <div className="nv-track-head">
        <span>{primary && "★ Demo principal · "}{categoryName(demo.category)}</span><strong>{demo.title}</strong>
        <BookmarkButton id={demo.id} title={demo.title} />
      </div>
      <audio ref={audio} preload="none" onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onTimeUpdate={e => setPosition(e.currentTarget.currentTime)}
        onLoadedMetadata={e => {
          const length = e.currentTarget.duration;
          if (Number.isFinite(length) && length > 0) setDuration(length);
        }}
        onError={() => { setPlaying(false); setMessage("No se pudo reproducir la demo."); }} />
      <div className="nv-track-row">
        <button type="button" className="nv-action" disabled={loading} onClick={toggle}
          aria-label={(loading ? "Cargando " : playing ? "Pausar demo " : "Escuchar demo ") + demo.title}>
          {loading ? "…" : <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
            <path d={playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3l15 9-15 9z"} />
          </svg>}
          {compact && <span>{loading ? "Cargando" : "Escuchar"}</span>}
        </button>
        <div className="nv-timeline" ref={timeline} hidden={compact}>
          {path && <>
            <svg className="nv-wave" viewBox={`0 0 ${width} 40`} preserveAspectRatio="none" aria-hidden="true">
              <path d={path} />
            </svg>
            <svg className="nv-wave nv-wave-played" viewBox={`0 0 ${width} 40`} preserveAspectRatio="none" aria-hidden="true">
              <path d={path} />
            </svg>
            <span className="nv-playhead" aria-hidden="true" />
          </>}
          <input type="range" min="0" max={duration} step="0.01" value={Math.min(position, duration)}
            aria-label={"Posición en " + demo.title} aria-valuetext={clock(position)}
            disabled={!path && !playing && position === 0}
            onChange={event => {
              if (audio.current?.readyState) {
                audio.current.currentTime = event.target.valueAsNumber;
                timeline.current?.style.setProperty("--nv-progress",
                  progressPercent(event.target.valueAsNumber, duration) + "%");
                setPosition(event.target.valueAsNumber);
              }
            }} />
        </div>
        <span>{(!claimAudio || playing || position > 0) && clock(position) + " / "}{clock(Math.round(duration))}</span>
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
