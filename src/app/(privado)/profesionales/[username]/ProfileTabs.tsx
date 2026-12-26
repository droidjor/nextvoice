"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { audioHint, pauseOthers } from "@/features/audio/pilot";
import PublishedPlayer from "@/features/audio/PublishedPlayer";
import type { PublicDemo } from "@/features/audio/publication";
import { clipTabs, type VisibleClip } from "@/features/video/visibility";
import ProfileVideos from "@/features/video/ProfileVideos";
import Icon from "@/components/ui/Icon";

type Clip = { url: string; name: string; bytes: number };
type Kind = "audio" | "video";
type Props = { videos?:VisibleClip[]; videoError?:boolean; demos: PublicDemo[]; demoError: boolean; owner: boolean; intro: string; tags: string[]; children: ReactNode };

function Player({ kind, clip }: { kind: Kind; clip: Clip }) {
  const [failed, setFailed] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const props = { controls: true, src: clip.url, onError: () => setFailed(true), "aria-label": clip.name };
  return (
    <div className="nv-sample">
      <strong>{clip.name}</strong>
      {failed ? <p role="alert">Este navegador no puede reproducir el archivo. Prueba otro formato.</p>
        : kind === "audio" ? <audio {...props} preload="metadata"
            onDurationChange={event => setSeconds(event.currentTarget.duration)}
            onLoadedMetadata={event => setSeconds(event.currentTarget.duration)} />
        : <video {...props} playsInline preload="metadata" />}
      {kind === "audio" && !failed && (
        <p role="status">
          {(clip.bytes / 1048576).toFixed(2)} MiB · {Number.isFinite(seconds) && seconds > 0
            ? Math.ceil(seconds * 100) / 100 + " s · " : ""}
          {audioHint(clip.name, clip.bytes, seconds)}
        </p>
      )}
    </div>
  );
}

export function Visit({ children }: { children: ReactNode }) {
  return <article className="nv-visit" onPlayCapture={event => {
    if (event.target instanceof HTMLMediaElement) {
      pauseOthers(event.target, event.currentTarget.querySelectorAll<HTMLMediaElement>("audio, video"));
    }
  }}>{children}</article>;
}

export default function ProfileTabs({ videos=[], videoError=false, demos, demoError, owner, intro, tags, children }: Props) {
  const [tab, select] = useState("Perfil");
  const [clips, setClips] = useState<Partial<Record<Kind, Clip>>>({});
  const [title, setTitle] = useState("");
  const [role, setRole] = useState("");
  const [year, setYear] = useState("");
  const urls = useRef(new Set<string>());
  useEffect(() => {
    const active = urls.current;
    return () => { active.forEach(url => URL.revokeObjectURL(url)); active.clear(); };
  }, []);

  function replace(kind: Kind, file?: File) {
    const prior = clips[kind];
    if (prior) {
      URL.revokeObjectURL(prior.url);
      urls.current.delete(prior.url);
    }
    const clip = file ? { url: URL.createObjectURL(file), name: file.name, bytes: file.size } : undefined;
    if (clip) urls.current.add(clip.url);
    setClips(current => ({ ...current, [kind]: clip }));
  }

  const tabs = owner ? ["Perfil", "Demos", "Vídeos", "Trayectoria"] : clipTabs(demos.length,videos.length);
  const kind = tab === "Demos" ? "audio" : "video";
  const media = clips[kind];
  const featured = title.trim();
  const subtitle = [role.trim(), year.trim()].filter(Boolean).join(" · ");
  const hasPreview = owner && (clips.audio || clips.video || featured);

  return (
    <section className="nv-sections" aria-label="Contenido del perfil">
      <div className="nv-switches" role="group" aria-label="Secciones">
        {tabs.map(item => (
          <button type="button" key={item} aria-pressed={tab === item}
            onClick={() => select(item)}>{item}</button>
        ))}
        {owner && <button className="nv-file-toggle" type="button" aria-pressed={tab === "Ficha"}
          onClick={() => select(tab === "Ficha" ? "Perfil" : "Ficha")}>
          <Icon name="person" />Ficha
        </button>}
      </div>

      {tab === "Ficha" && children}
      {!owner && videoError && <p role="status">No se pudieron consultar los vídeos.</p>}
      {!owner && tab === "Vídeos" && <ProfileVideos videos={videos} />}
      {demoError && tab === "Perfil" && <p role="status">No se pudieron consultar las demos. Recarga el perfil.</p>}
      {(tab === "Perfil" || tab === "Demos") && demos.slice(1).map(demo => (
        <PublishedPlayer key={demo.id} demo={demo} />
      ))}
      {owner && tab !== "Ficha" && (
        <p className="nv-local-note">
          {hasPreview || tab !== "Perfil"
            ? "Ensayo local · Lo que elijas aquí se pierde al recargar. Guarda las demos y el vídeo en sus apartados de edición."
            : "Solo tú ves tus ensayos locales. Cambia de pestaña para probar contenido sin guardarlo."}
        </p>
      )}

      {tab === "Perfil" && (
        <>
          {hasPreview && (
            <div className="nv-preview-grid">
              {clips.audio && <section className="nv-sheet">
                <h2><Icon name="sound" />Ensayo de audio</h2>
                <Player kind="audio" clip={clips.audio} />
              </section>}
              {(clips.video || featured) && <section className="nv-sheet">
                <h2><Icon name="cup" />Destacados</h2>
                {featured && <div className="nv-credit"><strong>{featured}</strong>{subtitle && <span>{subtitle}</span>}</div>}
                {clips.video && <Player kind="video" clip={clips.video} />}
              </section>}
            </div>
          )}
          <section className="nv-summary">
            <div>
              {tags.length > 0 && <ul>{[...new Set(tags)].map(tag => <li key={tag}>{tag}</li>)}</ul>}
              {intro && <p>{intro}</p>}
              {!tags.length && !intro && <p>Este perfil aún no tiene presentación.</p>}
            </div>
            <button type="button" className="nv-open-profile" onClick={() => select("Ficha")}>
              Ver ficha completa <Icon name="arrow" />
            </button>
          </section>
        </>
      )}

      {owner && (tab === "Demos" || tab === "Vídeos") && (
        <section key={kind} className="nv-sheet nv-try">
          <h2><Icon name={kind === "audio" ? "sound" : "studio"} />
            {kind === "audio" ? "Ensayo de audio" : "Vídeo destacado"}</h2>
          {kind === "audio" && <p>Piloto · MP3 de hasta 30 s y 3 MiB. Puedes ensayar otros formatos sin subirlos.</p>}
          {media && <Player key={media.url} kind={kind} clip={media} />}
          <div className="nv-actions">
            <label className="nv-action">
              {media ? "Cambiar archivo" : kind === "audio" ? "Elegir audio" : "Elegir vídeo"}
              <input type="file" accept={kind + "/*"} onChange={event => {
                const file = event.target.files?.[0];
                if (file) replace(kind, file);
                event.target.value = "";
              }} />
            </label>
            {media && <>
              <button type="button" onClick={() => select("Perfil")}>Ver en portada</button>
              <button type="button" onClick={() => replace(kind)}>Quitar</button>
            </>}
          </div>
        </section>
      )}

      {owner && tab === "Trayectoria" && (
        <section className="nv-sheet nv-try">
          <h2><Icon name="cup" />Trabajo destacado</h2>
          <div className="nv-fields">
            <label>Obra<input maxLength={100} value={title} onChange={e => setTitle(e.target.value)} /></label>
            <label>Personaje o función<input maxLength={90} value={role} onChange={e => setRole(e.target.value)} /></label>
            <label>Año<input inputMode="numeric" maxLength={4} value={year}
              onChange={e => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))} /></label>
          </div>
          <div className="nv-actions">
            {featured && <button type="button" className="nv-action" onClick={() => select("Perfil")}>Ver en portada</button>}
            {(title || role || year) && <button type="button" onClick={() => {
              setTitle(""); setRole(""); setYear("");
            }}>Quitar trabajo</button>}
          </div>
        </section>
      )}
    </section>
  );
}
