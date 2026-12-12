
"use client";

import { useState } from "react";
import Link from "next/link";
import { offers } from "@/data/offers";

export default function OfertasPage() {
  const categories = [
    "Todas",
    ...Array.from(new Set(offers.map((offer) => offer.category))),
  ];

  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [searchQuery, setSearchQuery] = useState("");

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase("es");

  const filteredOffers = offers.filter((offer) => {
    const matchesCategory =
      selectedCategory === "Todas" ||
      offer.category === selectedCategory;

    const searchableText = [
      offer.title,
      offer.category,
      offer.publisher,
      offer.location,
      offer.modality,
      offer.projectType,
      offer.description,
      offer.availability,
      offer.remuneration,
      ...offer.requirements,
    ]
      .join(" ")
      .toLocaleLowerCase("es");

    const matchesSearch =
      normalizedQuery === "" ||
      searchableText.includes(normalizedQuery);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* CABECERA */}
      <section className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          OPORTUNIDADES PROFESIONALES
        </p>

        <div className="max-w-3xl space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-5xl">
            Encuentra tu próximo proyecto.
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)] md:text-lg">
            Descubre nuevas oportunidades profesionales
            y conecta con proyectos del mundo de la voz.
          </p>
        </div>
      </section>

      {/* PUBLICAR CONVOCATORIA */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
              ¿BUSCAS TALENTO?
            </p>

            <h2 className="text-xl font-semibold text-[var(--foreground)] md:text-2xl">
              Tu próximo proyecto empieza aquí.
            </h2>

            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Comparte una oportunidad profesional y
              conecta con profesionales del sector.
            </p>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--background)] text-3xl text-[var(--secondary)]">
            +
          </div>
        </div>

        <p className="mt-5 text-xs text-[var(--muted)]">
          Publicación de convocatorias próximamente.
        </p>
      </section>

      {/* BUSCADOR Y FILTROS */}
      <section className="space-y-4">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[var(--muted)]">
            ⌕
          </span>

          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar proyectos, especialidades o ubicaciones..."
            aria-label="Buscar convocatorias"
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-4 pl-12 pr-12 text-sm text-[var(--foreground)] outline-none transition-colors focus:border-[var(--secondary)] placeholder:text-[var(--muted)]"
          />

          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-4 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full text-lg text-[var(--muted)] transition-colors hover:bg-[var(--background)] hover:text-[var(--foreground)]"
            >
              ×
            </button>
          )}
        </div>

        {/* FILTROS POR CATEGORÍA */}
        <div className="flex flex-wrap gap-2">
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

      {/* LISTADO DE CONVOCATORIAS */}
      <section className="space-y-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
              DESCUBRE OPORTUNIDADES
            </p>

            <h2 className="mt-1 text-2xl font-bold text-[var(--foreground)]">
              Convocatorias
            </h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              {filteredOffers.length} oportunidades disponibles
            </p>
          </div>

          <span className="text-xs text-[var(--muted)]">
            Vista de demostración
          </span>
        </div>

        {filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredOffers.map((offer) => (
              <article
                key={offer.id}
                className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--secondary)] hover:shadow-lg md:p-6"
              >
                {/* CATEGORÍA Y REMUNERACIÓN */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-[var(--background)] px-3 py-1.5 text-xs font-semibold text-[var(--secondary)]">
                    {offer.category}
                  </span>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)]">
                    <span className="text-[var(--secondary)]">€</span>
                    {offer.remuneration}
                  </span>
                </div>

                {/* INFORMACIÓN PRINCIPAL */}
                <div className="mt-6 flex-1 space-y-3">
                  <h3 className="text-xl font-bold leading-snug tracking-tight text-[var(--foreground)] md:text-2xl">
                    {offer.title}
                  </h3>

                  <div className="flex items-center gap-2 text-sm font-medium text-[var(--secondary)]">
                    <span>▣</span>
                    {offer.publisher}
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {offer.description}
                  </p>
                </div>

                {/* DETALLES DEL PROYECTO */}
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
                      Tipo de proyecto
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

                {/* ACCESO A LA CONVOCATORIA */}
                <Link
                  href={`/ofertas/${offer.id}`}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--secondary)] hover:bg-[var(--background)]"
                >
                  Ver convocatoria completa
                  <span className="text-[var(--secondary)]">→</span>
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
            <h3 className="text-lg font-semibold text-[var(--foreground)]">
              No hay convocatorias disponibles
            </h3>

            <p className="mt-2 text-sm text-[var(--muted)]">
              {normalizedQuery
                ? "No hemos encontrado proyectos que coincidan con tu búsqueda. Prueba con otros términos."
                : "Actualmente no existen oportunidades en esta categoría."}
            </p>

            {(searchQuery || selectedCategory !== "Todas") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("Todas");
                }}
                className="mt-5 rounded-lg border border-[var(--border)] px-5 py-2.5 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--background)]"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        )}
      </section>

      {/* INFORMACIÓN */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-xl text-[var(--secondary)]">
            ✓
          </div>

          <div className="space-y-2">
            <h2 className="font-semibold text-[var(--foreground)]">
              Un espacio para oportunidades profesionales.
            </h2>

            <p className="text-sm leading-relaxed text-[var(--muted)]">
              NextVoice está orientada a conectar proyectos
              profesionales con talento del mundo de la voz.
              Las oportunidades deberán contar con remuneración
              y condiciones económicas definidas.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
