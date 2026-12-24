"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const categories = [
  { id: "all", label: "Todos" },
  { id: "actor", label: "Actor / Actriz" },
  { id: "locutor", label: "Locutor" },
  { id: "director", label: "Director" },
  { id: "organization", label: "Estudio / Organización" },
] as const;

type Category = "actor" | "locutor" | "director" | "organization";

type Professional = {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  show_location: boolean;
};

type ProfileCategory = {
  profile_id: string;
  category: Category;
};

const categoryLabels: Record<Category, string> = {
  actor: "Actor / Actriz de doblaje",
  locutor: "Locutor",
  director: "Director",
  organization: "Estudio / Organización",
};

export default function ProfesionalesPage() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [profileCategories, setProfileCategories] = useState<
    ProfileCategory[]
  >([]);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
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
          .from("profiles")
          .select(`
            id,
            username,
            full_name,
            avatar_url,
            bio,
            location,
            show_location
          `)
          .eq("user_type", "professional")
          .eq("profile_visibility", "public")
          .order("full_name", { ascending: true });

        if (profilesError) throw profilesError;

        const loadedProfiles = (data ?? []) as Professional[];

        setProfessionals(loadedProfiles);

        if (loadedProfiles.length > 0) {
          const profileIds = loadedProfiles.map((profile) => profile.id);

          const { data: categoryData, error: categoryError } =
            await supabase
              .from("profile_categories")
              .select("profile_id, category")
              .in("profile_id", profileIds);

          if (categoryError) throw categoryError;

          setProfileCategories(
            (categoryData ?? []) as ProfileCategory[]
          );
        } else {
          setProfileCategories([]);
        }
      } catch (err) {
        console.error("Error cargando profesionales:", err);

        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar los profesionales."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfessionals();
  }, []);

  const filteredProfessionals = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return professionals.filter((professional) => {
      const professionalCategories = profileCategories
        .filter((item) => item.profile_id === professional.id)
        .map((item) => item.category);

      const matchesCategory =
        selectedCategory === "all" ||
        professionalCategories.includes(selectedCategory as Category);

      const searchableText = [
        professional.full_name,
        professional.username,
        professional.bio,
        professional.show_location ? professional.location : null,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch || searchableText.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [professionals, profileCategories, search, selectedCategory]);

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
            Busca por nombre o usuario y filtra por especialidad.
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
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={active}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                    active
                      ? "border-[var(--secondary)] bg-[var(--secondary)] text-white"
                      : "border-[var(--border)] hover:border-[var(--secondary)]"
                  }`}
                >
                  {category.label}
                </button>
              );
            })}
          </div>
        </div>

      </section>

      {/* DIRECTORIO */}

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
              {filteredProfessionals.length} profesionales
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
            <h3 className="font-bold text-red-500">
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
              const personCategories = profileCategories
                .filter((item) => item.profile_id === professional.id)
                .map((item) => item.category);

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
                  className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] transition hover:-translate-y-1 hover:border-[var(--secondary)]"
                >

                  <div className="flex flex-col items-center p-6 text-center">

                    {professional.avatar_url ? (
                      <img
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

                    {professional.show_location && professional.location && (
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
                            {categoryLabels[category]}
                          </span>
                        ))}
                      </div>
                    )}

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

                  <div className="border-t border-[var(--border)] px-6 py-3 text-center">
                    <span className="text-xs font-semibold text-[var(--secondary)]">
                      PROFESIONAL NEXTVOICE
                    </span>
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
                : "Prueba con otro nombre o selecciona una especialidad diferente."}
            </p>

            {(search || selectedCategory !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                }}
                className="mt-5 rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white hover:opacity-90"
              >
                Limpiar filtros
              </button>
            )}

          </div>
        )}

      </section>

    </div>
  );
}
