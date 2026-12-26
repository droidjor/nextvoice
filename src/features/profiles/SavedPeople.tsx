"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookmarkButton, Bookmarks } from "@/features/audio/Bookmarks";
import { profileGroups } from "@/features/audio/directoryAudio";
import { createClient } from "@/lib/supabase/client";
import { categoryLabel } from "./categories";
import { profilePath } from "./directory";
import { matchesPerson, orderedPeople, type SavedPerson } from "./peopleList";

export async function readPeople(viewer: string, signal: AbortSignal) {
  const client = createClient();
  const ids: string[] = [];
  for (let offset = 0; ; offset += 100) {
    const result = await client.from("saved_professionals").select("professional_id")
      .eq("owner_id", viewer).order("saved_at", { ascending: false }).order("professional_id")
      .range(offset, offset + 99).abortSignal(signal);
    if (result.error) throw result.error;
    for (const row of result.data) ids.push(row.professional_id);
    if (result.data.length < 100) break;
  }
  const people: SavedPerson[] = [];
  for (const group of profileGroups(ids)) {
    const result = await client.from("nv_professional_directory")
      .select("id,full_name,username,avatar_url,categories,languages,availability")
      .in("id", group).abortSignal(signal);
    if (result.error) throw result.error;
    people.push(...result.data);
  }
  return orderedPeople(ids, people);
}

export default function SavedPeople({ viewer }: { viewer: string }) {
  const [rows, setRows] = useState<ReturnType<typeof orderedPeople> | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const version = useRef(0);

  useEffect(() => {
    let current: AbortController | undefined;
    function refresh() {
      current?.abort();
      const request = new AbortController();
      current = request;
      const snapshot = version.current;
      readPeople(viewer, request.signal).then(result => {
        if (request.signal.aborted || snapshot !== version.current) return;
        setRows(result);
        setFailed(false);
      }).catch(() => {
        if (request.signal.aborted || snapshot !== version.current) return;
        setRows(null);
        setFailed(true);
      });
    }
    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      current?.abort();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, [viewer]);

  function remove(id: string) {
    version.current++;
    setRows(old => old && old.filter(row => row.id !== id));
  }

  if (failed) return <p role="alert">No se pudieron cargar tus profesionales. Vuelve a abrir esta pestaña para reintentar.</p>;
  if (!rows) return <p role="status">Buscando perfiles guardados…</p>;
  const filtered = rows.filter(row => matchesPerson(row.person, query, categoryLabel));
  return (
    <Bookmarks professional viewer={viewer} ids={rows.map(row => row.id)} onRemoved={remove}>
      {!rows.length ? (
        <section className="nv-sheet">
          <h2>Guarda a quienes quieras volver a encontrar</h2>
          <p>Elige «Guardar perfil» en el directorio o en la ficha de un profesional, incluso si todavía no tiene demos.</p>
          <Link className="nv-more" href="/comunidad/usuarios">Explorar profesionales →</Link>
        </section>
      ) : <>
        <div className="nv-fields">
          <label>Buscar profesional
            <input type="search" value={query} onChange={event => setQuery(event.target.value)}
              placeholder="Nombre, usuario, especialidad o idioma" />
          </label>
        </div>
        <div className="nv-shelf-results">
          <p role="status">{filtered.length === 1 ? "1 perfil" : filtered.length + " perfiles"}</p>
          {query && <button type="button" onClick={() => setQuery("")}>Limpiar búsqueda</button>}
        </div>
        <div className="nv-shelf-grid">
          {filtered.map(({ id, person }) => {
            const name = person?.full_name?.trim() || person?.username || "Profesional";
            const href = profilePath(person?.username ?? null);
            return (
              <article key={id} className="nv-shelf-card nv-person-card">
                {person ? <>
                  <div className="nv-shelf-voice">
                    {person.avatar_url && /^https?:\/\//i.test(person.avatar_url)
                      ? <Image alt="" width={52} height={52} unoptimized src={person.avatar_url} referrerPolicy="no-referrer" />
                      : <span aria-hidden="true">{name.slice(0, 2).toUpperCase()}</span>}
                    <h2>{name}</h2>
                  </div>
                  <p>{person.categories.map(categoryLabel).join(" · ")}</p>
                  <p>{[person.languages, person.availability].filter(Boolean).join(" · ")}</p>
                </> : <h2>Perfil no disponible</h2>}
                <div className="nv-card-links">
                  <BookmarkButton professional missing={!person} id={id} title={person ? name : "perfil no disponible"} />
                  {href && <Link className="nv-open-profile" prefetch={false} href={href}>Ver perfil →</Link>}
                </div>
              </article>
            );
          })}
        </div>
      </>}
    </Bookmarks>
  );
}
