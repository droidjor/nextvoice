"use client";

import { useEffect, useRef, useState } from "react";
import { peaks, type PublicDemo } from "./publication";

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

async function waveform(bytes: ArrayBuffer) {
  const decoder = new OfflineAudioContext(1, 1, 16000);
  const buffer = await decoder.decodeAudioData(bytes);
  return peaks(buffer.getChannelData(0));
}

export default function PublishedPlayer({ demo }: { demo: PublicDemo }) {
  const audio = useRef<HTMLAudioElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [bars, setBars] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [message, setMessage] = useState("");
  const [duration, setDuration] = useState(demo.duration_ms / 1000);

  useEffect(() => {
    const player = audio.current;
    return () => {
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
      const controller = new AbortController();
      pending.current = controller;
      setLoading(true);
      try {
        const response = await fetch("/api/escuchar", {
          cache: "no-store", headers: { "x-nv-demo": demo.id }, signal: controller.signal,
        });
        if (!response.ok || response.headers.get("content-type") !== "audio/mpeg") {
          setMessage(response.status === 401 ? "Inicia sesión para escuchar." : "Demo no disponible. Recarga la ficha.");
          return;
        }
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        if (player.src) URL.revokeObjectURL(player.src);
        player.src = URL.createObjectURL(blob);
        setPosition(0);
        void blob.arrayBuffer().then(waveform).then(values => {
          if (!controller.signal.aborted) setBars(values);
        }).catch(() => { /* Sin decodificador visual se conserva la barra de progreso. */ });
      } catch {
        if (!controller.signal.aborted) setMessage("No se pudo cargar el audio. Vuelve a intentarlo.");
        return;
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    try { await player.play(); }
    catch { setMessage("Pulsa de nuevo para reproducir."); }
  }

  return (
    <section className="nv-track" aria-label="Demo publicada">
      <div className="nv-track-head">
        <span>Demo de voz</span><strong>{demo.title}</strong>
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
          aria-label={loading ? "Cargando" : playing ? "Pausar demo" : "Escuchar demo"}>
          {loading ? "…" : <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
            <path d={playing ? "M5 4h5v16H5zM14 4h5v16h-5z" : "M6 3l15 9-15 9z"} />
          </svg>}
        </button>
        <div className="nv-timeline">
          {bars.length > 0 && <div aria-hidden="true" className="nv-bars">
            {bars.map((height, i) => <i key={i} style={{ height: Math.max(6, height) + "%",
              background: i / bars.length < position / duration ? "var(--secondary)" : "var(--muted)" }} />)}
          </div>}
          <input type="range" min="0" max={duration} step="0.01" value={Math.min(position, duration)}
            aria-label="Posición en la demo" aria-valuetext={clock(position)}
            disabled={!bars.length && !playing && position === 0}
            onChange={event => {
              if (audio.current?.readyState) {
                audio.current.currentTime = event.target.valueAsNumber;
                setPosition(event.target.valueAsNumber);
              }
            }} />
        </div>
        <span>{clock(position)} / {clock(Math.round(duration))}</span>
      </div>
      {message && <p role="status">{message}</p>}
    </section>
  );
}
