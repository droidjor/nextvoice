"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { offers } from "@/data/offers";

export default function OfertasPage() {
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [search, setSearch] = useState("");

  const categories = [
    "Todas",
    ...Array.from(new Set(offers.map((offer) => offer.category))),
  ];

  const filteredOffers = useMemo(() => {
    const term = search.trim().toLowerCase();

    return offers.filter((offer) => {
      const matchesCategory =
        selectedCategory === "Todas" ||
        offer.category === selectedCategory;

      const searchableContent = [
        offer.title,
        offer.publisher,
        offer.publisherType,
        offer.location,
        offer.modality,
        offer.category,
        offer.projectType,
        offer.description,
        offer.remuneration,
        offer.remunerationDetails,
        ...offer.requirements,
      ].join(" ").toLowerCase();

      return matchesCategory &&
        (!term || searchableContent.includes(term));
    });
  }, [selectedCategory, search]);

  const hasFilters = search.trim() !== "" ||
    selectedCategory !== "Todas";

  function clearFilters() {
    setSearch("");
    setSelectedCategory("Todas");
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* CABECERA */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 md:p-11">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[var(--secondary)] opacity-[0.07] blur-3xl" />

        <div className="relative max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--background)] px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--secondary)]" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
              Mercado profesional
            </span>
          </div>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-[var(--foreground)] md:text-5xl">
            Tu talento merece
            <span className="block text-[var(--secondary)]">
              grandes proyectos.
            </span>
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)] md:text-lg">
            Descubre convocatorias profesionales remuneradas,
            conecta con estudios y productoras y encuentra
            nuevas oportunidades en el mundo de la voz.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="#convocatorias"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--secondary)] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              Explorar convocatorias →
            </a>

            <span className="inline-flex items-center rounded-xl border border-[var(--border)] px-4 py-3 text-sm text-[var(--muted)]">
              Oportunidades remuneradas
            </span>
          </div>
        </div>
      </section>

      {/* PUBLICAR */}
      <section className="flex flex-col gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
            ¿BUSCAS TALENTO?
          </p>

          <h2 className="text-xl font-bold text-[var(--foreground)] md:text-2xl">
            Tu próximo proyecto empieza aquí.
          </h2>

          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Estudios, productoras, directores y empresas
            podrán publicar sus convocatorias profesionales,
            indicando las condiciones económicas y los
            requisitos del proyecto.
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
          <span className="rounded-xl bg-[var(--background)] px-5 py-3 text-center text-sm font-semibold text-[var(--secondary)]">
            Publicación próximamente
          </span>
        </div>
      </section>

      {/* BUSCADOR Y FILTROS */}
      <section id="convocatorias" className="scroll-mt-8 space-y-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
            ENCUENTRA TU OPORTUNIDAD
          </p>

          <h2 className="text-2xl font-bold text-[var(--foreground)]">
            Convocatorias profesionales
          </h2>

          <p className="text-sm text-[var(--muted)]">
            Busca por especialidad, entidad, ubicación o condiciones.
          </p>
        </div>

        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-xl text-[var(--muted)]">
            ⌕
          </span>

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Ej. doblaje, locución, Madrid, estudio..."
            aria-label="Buscar convocatorias"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-4 pl-12 pr-4 text-sm text-[var(--foreground)] outline-none transition-colors placeholder:text-[var(--muted)] focus:border-[var(--secondary)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((category) => {
            const isSelected = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isSelected}
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  isSelected
                    ? "border-[var(--secondary)] bg-[var(--secondary)] text-white"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--secondary)] hover:text-[var(--foreground)]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* RESULTADOS */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border)] pb-4">
          <div>
            <h2 className="text-xl font-bold text-[var(--foreground)]">
              Oportunidades disponibles
            </h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {filteredOffers.length} convocatorias encontradas
            </p>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-sm font-semibold text-[var(--secondary)] hover:underline"
            >
              Limpiar filtros ×
            </button>
          )}
        </div>

        {filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredOffers.map((offer) => (
              <article
                key={offer.id}
                className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-[var(--secondary)] hover:shadow-lg md:p-6"
              >
                {/* IDENTIFICACIÓN */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--secondary)]">
                    {offer.category}
                  </span>

                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                      offer.status === "Abierta"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : "bg-[var(--background)] text-[var(--muted)]"
                    }`}
                  >
                    {offer.status}
                  </span>
                </div>

                {/* INFORMACIÓN PRINCIPAL */}
                <div className="mt-6 flex-1 space-y-3">
                  <h3 className="text-xl font-bold leading-snug tracking-tight text-[var(--foreground)] md:text-2xl">
                    {offer.title}
                  </h3>

                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-[var(--secondary)]">
                      {offer.publisher}
                    </p>

                    <p className="text-xs text-[var(--muted)]">
                      {offer.publisherType}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {offer.description}
                  </p>
                </div>

                {/* DETALLES */}
                <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-[var(--background)] p-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                      Ubicación
                    </p>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {offer.location}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                      Modalidad
                    </p>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {offer.modality}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                      Proyecto
                    </p>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {offer.projectType}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                      Disponibilidad
                    </p>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {offer.availability}
                    </p>
                  </div>
                </div>

                {/* REMUNERACIÓN */}
                <div className="mt-4 rounded-xl border border-[var(--border)] p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                    Condiciones económicas
                  </p>

                  <p className="mt-2 text-sm font-bold text-[var(--foreground)]">
                    {offer.remuneration}
                  </p>

                  <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
                    {offer.remunerationDetails}
                  </p>
                </div>

                {/* ACCESO */}
                <Link
                  href={`/ofertas/${offer.id}`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--secondary)] hover:bg-[var(--background)]"
                >
                  Ver convocatoria completa
                  <span className="text-[var(--secondary)] transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">
            <div className="text-3xl text-[var(--muted)]">⌕</div>

            <h3 className="mt-4 text-lg font-semibold text-[var(--foreground)]">
              No encontramos convocatorias
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              Prueba con otros términos o cambia la categoría.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-[var(--secondary)] px-5 py-3 text-sm font-semibold text-white"
            >
              Mostrar todas las oportunidades
            </button>
          </div>
        )}
      </section>

      {/* FILOSOFÍA DEL ESPACIO */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-xl text-[var(--secondary)]">
            ✓
          </div>

          <div className="space-y-2">
            <h2 className="font-semibold text-[var(--foreground)]">
              Un espacio para el trabajo profesional.
            </h2>

            <p className="text-sm leading-relaxed text-[var(--muted)]">
              NextVoice reserva este espacio para oportunidades
              laborales remuneradas. Cada entidad convocante
              establecerá las condiciones económicas y los
              requisitos de sus proyectos. Los encuentros,
              actividades y propuestas comunitarias tienen
              su propio espacio en Comunidad.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
