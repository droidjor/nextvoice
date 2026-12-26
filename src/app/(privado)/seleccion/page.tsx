"use client";

import Casting, { type CastingNavigation } from "@/features/casting/Casting";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { BookmarkButton, Bookmarks } from "@/features/audio/Bookmarks";
import { listeningSession, profileGroups } from "@/features/audio/directoryAudio";
import { categories, categoryName } from "@/features/audio/presentation";
import PublishedPlayer from "@/features/audio/PublishedPlayer";
import { matchSelection, resolveSelection, type Picked, type Recording, type Voice } from "@/features/audio/selection";
import SavedPeople from "@/features/profiles/SavedPeople";
import { profilePath } from "@/features/profiles/directory";
import { createClient } from "@/lib/supabase/client";

type Shelf = { viewer: string; items: Picked[] };

async function readShelf(signal: AbortSignal): Promise<Shelf> {
  const client = createClient();
  const { data: { user }, error } = await client.auth.getUser();
  if (error || !user) throw new Error();
  const ids = new Set<string>();
  for (let offset = 0; ; offset += 100) {
    const result = await client.from("saved_demos").select("demo_id")
      .eq("owner_id", user.id).order("saved_at", { ascending: false }).order("demo_id")
      .range(offset, offset + 99).abortSignal(signal);
    if (result.error) throw result.error;
    for (const mark of result.data) ids.add(mark.demo_id);
    if (result.data.length < 100) break;
  }

  const recordings: Recording[] = [];
  for (const group of profileGroups([...ids])) {
    const result = await client.from("voice_demos").select("id,profile_id,title,category,duration_ms,status")
      .eq("status", "published").in("id", group).abortSignal(signal);
    if (result.error) throw result.error;
    recordings.push(...result.data);
  }
  const voices: Voice[] = [];
  for (const group of profileGroups([...new Set(recordings.map(row => row.profile_id))])) {
    const result = await client.from("nv_professional_directory").select("id,full_name,username,avatar_url")
      .in("id", group).abortSignal(signal);
    if (result.error) throw result.error;
    voices.push(...result.data);
  }
  return { viewer: user.id, items: resolveSelection([...ids], recordings, voices) };
}

export default function SelectionPage() {
  const [tab, setTab] = useState<"people" | "demos" | "casting">("demos");
  const casting = useRef<CastingNavigation>(null);
  const people = tab === "people";
  const [shelf, setShelf] = useState<Shelf | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [claimAudio] = useState(() => listeningSession());
  const version = useRef(0);

  useEffect(() => {
    let disposed = false;
    let viewer = "";
    let current: AbortController | undefined;
    function reload() {
      current?.abort();
      const request = new AbortController();
      current = request;
      const snapshot = version.current;
      readShelf(request.signal).then(result => {
        if (request.signal.aborted || snapshot !== version.current) return;
        viewer = result.viewer;
        setShelf(result);
        setFailed(false);
      }).catch(() => {
        if (request.signal.aborted || snapshot !== version.current) return;
        setShelf(null);
        setFailed(true);
      });
    }
    reload();
    window.addEventListener("focus", reload);
    window.addEventListener("pageshow", reload);
    const { data } = createClient().auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || (event === "SIGNED_IN" && viewer !== session?.user.id)) {
        viewer = session?.user.id ?? "";
        current?.abort();
        setShelf(null);
        setQuery("");
        setCategory("");
        // Esperar a que termine el callback de autenticación.
        window.setTimeout(() => { if (!disposed) reload(); }, 0);
      }
    });
    return () => {
      disposed = true;
      current?.abort();
      data.subscription.unsubscribe();
      window.removeEventListener("focus", reload);
      window.removeEventListener("pageshow", reload);
    };
  }, []);

  function removed(id: string) {
    version.current++;
    setShelf(old => old && { ...old, items: old.items.filter(item => item.id !== id) });
  }

  const items = shelf?.items ?? [];
  const visible = items.filter(item => matchSelection(item, query, category,
    item.available ? categoryName(item.available.demo.category) : ""));
  const filtering = Boolean(query.trim() || category);
  return (
    <div className="nv-shelf">
      <header className="nv-shelf-title">
        <div>
          <span><Icon name="bookmark" /> Solo tú puedes ver esta lista</span>
          <h1>Mi selección</h1>
          {shelf && tab === "demos" && <p aria-live="polite">{items.length === 1 ? "1 demo" : items.length + " demos"}
            {items.length > 1 && " · Los más recientes primero"}</p>}
          {tab === "casting" && <p>Carpetas privadas de casting</p>}
          {people && <p>Perfiles guardados · Los más recientes primero</p>}
        </div>
        <Link href="/comunidad/usuarios" className="nv-outline"><Icon name="search" />Buscar voces</Link>
      </header>
      <div className="nv-shelf-tabs" role="group" aria-label="Tipo de selección">
        <button type="button" aria-pressed={tab === "demos"} onClick={() => setTab("demos")}>Demos</button>
        <button type="button" aria-pressed={people} onClick={() => setTab("people")}>Profesionales</button>
        <button type="button" aria-pressed={tab === "casting"} onClick={() => {
          if (tab === "casting") casting.current?.backToFolders();
          else setTab("casting");
        }}>Carpetas</button>
      </div>
      {failed && <div className="nv-sheet" role="alert">
        <h2>No se pudo cargar tu selección</h2>
        <p>Comprueba tu sesión y vuelve a intentarlo.</p>
        <button type="button" className="nv-more" onClick={() => window.location.reload()}>Reintentar</button>
      </div>}
      {!shelf && !failed && <p role="status">Cargando tu selección…</p>}
      {shelf && tab === "casting" && <Casting ref={casting} key={shelf.viewer} viewer={shelf.viewer} demos={items} />}
      {shelf && people && <SavedPeople key={shelf.viewer} viewer={shelf.viewer} />}
      {shelf && tab === "demos" && <Bookmarks key={shelf.viewer} viewer={shelf.viewer} ids={items.map(item => item.id)} onRemoved={removed}>
        {!items.length ? (
          <section className="nv-sheet">
            <h2>Tu primera voz favorita</h2>
            <p>Pulsa el marcador junto a una demo en el directorio o en la ficha profesional para encontrarla aquí.</p>
            <Link href="/comunidad/usuarios" className="nv-more">Explorar profesionales <Icon name="arrow" /></Link>
          </section>
        ) : <>
          <div className="nv-fields nv-shelf-search">
            <label>Buscar en mi selección
              <input type="search" placeholder="Profesional, demo o categoría" value={query}
                onChange={event => setQuery(event.target.value)} />
            </label>
            <label>Categoría
              <select value={category} onChange={event => setCategory(event.target.value)}>
                <option value="">Todas</option>
                {categories.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </label>
          </div>
          {filtering && <div className="nv-shelf-results">
            <p role="status">{visible.length ? visible.length + " de " + items.length : "Sin coincidencias"}</p>
            <button type="button" onClick={() => { setQuery(""); setCategory(""); }}>Limpiar filtros</button>
          </div>}
          <div className="nv-shelf-grid">
            {visible.map(({ id, available }) => {
              if (!available) return (
                <article key={id} className="nv-shelf-missing">
                  <div><strong>Demo no disponible</strong><p>Puedes conservar el marcador o quitarlo.</p></div>
                  <BookmarkButton missing id={id} title="no disponible" />
                </article>
              );
              const { voice, demo } = available;
              const href = profilePath(voice.username);
              const name = voice.full_name?.trim() || voice.username || "Profesional";
              return (
                <article key={id} className="nv-shelf-card">
                  <div className="nv-shelf-voice">
                    {voice.avatar_url && /^https?:\/\//i.test(voice.avatar_url)
                      ? <Image alt="" width={52} height={52} unoptimized src={voice.avatar_url} referrerPolicy="no-referrer" />
                      : <span aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>}
                    <h2>{name}</h2>
                    {href && <Link href={href} prefetch={false} aria-label={"Ver perfil de " + name}>Ver perfil <Icon name="arrow" /></Link>}
                  </div>
                  <PublishedPlayer demo={demo} claimAudio={claimAudio} />
                </article>
              );
            })}
          </div>
        </>}
      </Bookmarks>}
    </div>
  );
}
