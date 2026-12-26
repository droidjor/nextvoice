import { useEffect, useRef, useState } from "react";
import type { Picked } from "@/features/audio/selection";
import { castingQueue, type QueueView } from "./queue";

type Props = {
  tracks: NonNullable<Picked["available"]>[];
  claim: (stop: () => void) => () => void;
};

export default function CastingQueue({ tracks, claim }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const session = useRef<ReturnType<typeof castingQueue> | null>(null);
  const [view, show] = useState<QueueView | null>(null);
  const index = view?.index ?? -1;
  const track = tracks[index];

  useEffect(() => () => {
    session.current?.dispose();
    session.current = null;
  }, []);

  function play(position: number) {
    if (!audio.current) return;
    session.current ??= castingQueue(audio.current, tracks.map(t => t.demo.id), claim, show);
    void session.current.start(position);
  }

  return <div className="nv-cast-queue">
    <div role="status">
      {track && <><small>Demo {index + 1} de {tracks.length}</small>
        <strong>{track.demo.title} · {track.voice.full_name || track.voice.username || "Profesional"}</strong></>}
      {view?.message}
    </div>
    <audio ref={audio} controls preload="none" hidden={!view?.ready} aria-label="Escucha de casting" />
    {track ? <div>
      <button type="button" className="nv-outline" disabled={!index} onClick={() => play(index - 1)}>Anterior</button>
      <button type="button" className="nv-outline" disabled={index + 1 >= tracks.length}
        onClick={() => play(index + 1)}>Siguiente</button>
      <button type="button" className="nv-more" onClick={() => session.current?.stop()}>Detener</button>
    </div> : <button type="button" className="nv-action" onClick={() => play(0)}>
      <span aria-hidden="true">▶</span> Escuchar todas ({tracks.length})
    </button>}
  </div>;
}
