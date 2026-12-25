"use client";

import Link from "next/link";
import { directoryColumns, profilePath, type Professional } from "@/features/profiles/directory";
import Image from "next/image";
import { Bookmarks, BookmarkButton } from "@/features/audio/Bookmarks";
import PublishedPlayer from "@/features/audio/PublishedPlayer";
import type { PublicDemo } from "@/features/audio/publication";
import { listeningSession, mainDemos, previewColumns, profileGroups, type PreviewRow } from "@/features/audio/directoryAudio";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

import { professionalCategories, categoryLabel, type Category } from "@/features/profiles/categories";

import { CareerFilters, ExperienceBadge } from "@/features/profiles/CareerFields";
import { fieldsFor, matchesCareer, type Filters } from "@/features/profiles/career";

const categories = [
  { id: "all", label: "Todos" },
  ...professionalCategories.map(({ id, filter }) => ({ id, label: filter })),
];

export default function ProfesionalesPage() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [previews, setPreviews] = useState<Map<string, PublicDemo> | null>(null);
  const [audioError, setAudioError] = useState(false);
  const [onlyAudio, setOnlyAudio] = useState(false);
  const [claimAudio] = useState(() => listeningSession());
  const [filters, setFilters] = useState<Filters>({});

  const [viewer, setViewer] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function loadProfessionals() {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error("Debes iniciar sesión para explorar profesionales.");
        }

        const { data, error: profilesError } = await supabase
          .from("nv_professional_directory")
          .select(directoryColumns)
          .order("full_name", { ascending: true }).abortSignal(signal);

        if (profilesError) throw profilesError;
        if (signal.aborted) return;
        const people = (data ?? []) as Professional[];
        setViewer(user.id);
        setProfessionals(people);
        setLoading(false);

        // Una incidencia de audio no debe impedir consultar las fichas.
        try {
          const ids = people.map(person => person.id);
          const rows: PreviewRow[] = [];
          for (const group of profileGroups(ids)) {
            const response = await supabase.from("voice_demos").select(previewColumns)
              .eq("status", "published").in("profile_id", group).abortSignal(signal);
            if (signal.aborted) return;
            if (response.error) throw response.error;
            rows.push(...(response.data ?? []) as PreviewRow[]);
          }
          if (!signal.aborted) setPreviews(mainDemos(ids, rows));
        } catch {
          if (!signal.aborted) setAudioError(true);
        }
      } catch (err) {
        if (signal.aborted) return;
        console.error("Error cargando profesionales:", err);

        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar los profesionales."
        );
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }

    void loadProfessionals();
    return () => controller.abort();
  }, []);

  const filteredProfessionals = useMemo(() => {
    const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const normalizedSearch = normalize(search.trim());

    return professionals.filter((professional) => {
      if (onlyAudio && !previews?.has(professional.id)) return false;
      const professionalCategoriesForUser = professional.categories;
      const matchesCategory =
        selectedCategory === "all" ||
        professionalCategoriesForUser.includes(selectedCategory as Category);

      const searchableText = [
        professional.full_name,
        professional.username,
        professional.bio,
        ...professionalCategoriesForUser.map(categoryLabel),
        professional.location,
      ]
        .filter(Boolean)
        .join(" ");

      const matchesSearch =
        !normalizedSearch || normalize(searchableText).includes(normalizedSearch);

      return matchesCategory && matchesSearch && matchesCareer(professional, filters);
    });
  }, [professionals, search, selectedCategory, filters, onlyAudio, previews]);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* CABECERA */}

      <header className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-[var(--secondary)]">
          COMUNIDAD · USUARIOS
        </p>

        <h1 className="text-3xl font-bold text-[var(--foreground)] md:text-4xl">
          Profesionales
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
          Descubre profesionales del doblaje y la locución,
          conoce sus trabajos y conecta con personas que
          comparten tu pasión por las voces.
        </p>
      </header>

      {/* BUSCADOR */}

      <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">

        <div>
          <h2 className="text-lg font-bold">
            Encuentra profesionales
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Busca por nombre, usuario o especialidad.
          </p>
        </div>

        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[var(--muted)]">
            ⌕
          </span>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar profesionales"
            placeholder="Buscar profesionales..."
            className="w-full rounded-xl border border-[var(--border)] bg-transparent py-3 pl-11 pr-4 outline-none transition focus:border-[var(--secondary)]"
          />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Filtrar por especialidad
          </p>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const active = selectedCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category.id);
                    const next: Filters = { experience: filters.experience };
                    for (const field of fieldsFor([category.id])) next[field] = filters[field];
                    setFilters(next);
                  }}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "border-[var(--secondary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] hover:border-[var(--secondary)]"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

        <CareerFilters filters={filters} role={selectedCategory} change={setFilters} />
        {audioError ? <p role="status">No se pudieron cargar las demos. Puedes seguir viendo los perfiles.</p>
          : !error && <button className="nv-audio-filter" type="button" disabled={!previews}
              aria-pressed={onlyAudio} onClick={() => setOnlyAudio(value => !value)}>
              <span aria-hidden="true">{onlyAudio ? "✓" : "▶"}</span> Solo con demo
            </button>}
      </section>

      {/* DIRECTORIO */}

      <Bookmarks professional key={"profiles-" + viewer} viewer={viewer}
        ids={professionals.map(person => person.id).filter(id => id !== viewer)}>
      <Bookmarks key={viewer} viewer={viewer} ids={previews ? Array.from(previews.values(), demo => demo.id) : []}>
      <section className="space-y-5">

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">
              Directorio NextVoice
            </h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Profesionales que forman parte de nuestra comunidad.
            </p>
          </div>

          {!loading && (
            <span className="text-sm text-[var(--muted)]">
              {filteredProfessionals.length} {filteredProfessionals.length === 1 ? "profesional" : "profesionales"}
            </span>
          )}
        </div>

        {/* CARGANDO */}

        {loading && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-12 text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--secondary)]" />

            <p className="text-sm text-[var(--muted)]">
              Descubriendo profesionales...
            </p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/5 p-6">
            <h3 className="font-bold text-red-300">
              No se pudo cargar el directorio
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {error}
            </p>
          </div>
        )}

        {/* RESULTADOS */}

        {!loading && !error && filteredProfessionals.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {filteredProfessionals.map((professional) => {
              const demo = previews?.get(professional.id);
              const href = profilePath(professional.username);
              const personCategories = professional.categories;
              const initials = (
                professional.full_name ||
                professional.username ||
                "NV"
              )
                .trim()
                .slice(0, 2)
                .toUpperCase();

              return (
                <article
                  key={professional.id}
                  className="nv-level-host overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-1 hover:border-[var(--secondary)]"
                >

                  <ExperienceBadge level={professional.experience} />
                  <div className="nv-card-body flex flex-col items-center p-6 text-center">

                    {professional.avatar_url ? (
                      <Image width={96} height={96} unoptimized referrerPolicy="no-referrer"
                        src={professional.avatar_url}
                        alt={`Fotografía de ${professional.full_name || professional.username}`}
                        className="h-24 w-24 rounded-full border-2 border-[var(--border)] object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[var(--border)] bg-[var(--background)] text-2xl font-bold text-[var(--secondary)]">
                        {initials}
                      </div>
                    )}

                    <h3 className="mt-4 text-lg font-bold">
                      {professional.full_name || professional.username}
                    </h3>

                    {professional.username && (
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        @{professional.username}
                      </p>
                    )}

                    {demo && <div className="nv-preview">
                      <PublishedPlayer key={demo.id} demo={demo} claimAudio={claimAudio} />
                    </div>}

                    {professional.location && (
                      <p className="mt-2 text-xs text-[var(--muted)]">
                        📍 {professional.location}
                      </p>
                    )}

                    {personCategories.length > 0 && (
                      <div className="mt-4 flex flex-wrap justify-center gap-2">
                        {personCategories.map((category) => (
                          <span
                            key={category}
                            className="rounded-full bg-[var(--secondary)]/10 px-3 py-1 text-xs font-medium text-[var(--secondary)]"
                          >
                            {categoryLabel(category)}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="nv-card-info">
                      {professional.availability && <p>{professional.availability}</p>}
                      {professional.languages && <p>{professional.languages}</p>}
                      {professional.voice_tones.length > 0 && <p>Tono · {professional.voice_tones.join(", ")}</p>}
                      {professional.voice_ages.length > 0 && <p>Voz · {professional.voice_ages.join(", ")}</p>}
                      {professional.accents && <p>Acentos · {professional.accents}</p>}
                      {professional.sound_skills.length > 0 && <p>{professional.sound_skills.join(" · ")}</p>}
                      {professional.source_languages && <p>Origen · {professional.source_languages}</p>}
                      {professional.target_languages && <p>Destino · {professional.target_languages}</p>}
                    </div>

                    {professional.bio ? (
                      <p className="mt-4 line-clamp-4 text-sm leading-relaxed text-[var(--muted)]">
                        {professional.bio}
                      </p>
                    ) : (
                      <p className="mt-4 text-sm italic text-[var(--muted)]">
                        Este profesional todavía no ha añadido una presentación.
                      </p>
                    )}

                  </div>

                  <div className="nv-card-links border-t border-[var(--border)]">
                    {professional.id !== viewer && <BookmarkButton professional id={professional.id}
                      title={professional.full_name || professional.username || "profesional"} />}
                    {href ? (
                      <Link href={href} prefetch={false} className="nv-open-profile"
                        aria-label={`Ver perfil de ${professional.full_name || professional.username}`}>
                        Ver perfil <span aria-hidden="true">→</span>
                      </Link>
                    ) : <span className="text-sm text-[var(--muted)]">Sin nombre de usuario</span>}
                  </div>

                </article>
              );
            })}

          </div>
        )}

        {/* SIN RESULTADOS */}

        {!loading && !error && filteredProfessionals.length === 0 && (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-14 text-center">

            <div className="text-4xl">◎</div>

            <h3 className="mt-4 text-xl font-bold">
              {professionals.length === 0
                ? "El directorio está empezando."
                : "No encontramos resultados."}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
              {professionals.length === 0
                ? "Cuando los profesionales publiquen sus perfiles, aparecerán aquí para que toda la comunidad pueda descubrirlos."
                : onlyAudio ? "Prueba a quitar el filtro Solo con demo." : "Prueba con otro nombre o selecciona una especialidad diferente."}
            </p>

            {(onlyAudio || search || selectedCategory !== "all" || Object.values(filters).some(Boolean)) && (
              <button
                type="button"
                onClick={() => {
                  setOnlyAudio(false);
                  setSearch("");
                  setSelectedCategory("all");
                  setFilters({});
                }}
                className="mt-5 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
              >
                Limpiar filtros
              </button>
            )}

          </div>
        )}

      </section>
      </Bookmarks>
      </Bookmarks>

    </div>
  );
}
