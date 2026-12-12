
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

  const filteredOffers =
    selectedCategory === "Todas"
      ? offers
      : offers.filter((offer) => offer.category === selectedCategory);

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

      {/* BUSCADOR PENDIENTE */}
      <section className="space-y-4">
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-[var(--muted)]">
            ⌕
          </span>

          <input
            type="text"
            disabled
            placeholder="Buscar proyectos, especialidades o ubicaciones..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-4 pl-12 pr-4 text-sm text-[var(--foreground)] opacity-70 outline-none placeholder:text-[var(--muted)]"
          />
        </div>

        {/* FILTROS FUNCIONALES */}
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
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredOffers.map((offer) => (
              <article
                key={offer.id}
                className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--secondary)] md:p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--secondary)]">
                    {offer.category}
                  </span>

                  <span className="text-xs text-[var(--muted)]">
                    Ejemplo
                  </span>
                </div>

                <div className="mt-5 flex-1 space-y-3">
                  <h3 className="text-lg font-semibold text-[var(--foreground)] md:text-xl">
                    {offer.title}
                  </h3>

                  <p className="text-sm font-medium text-[var(--muted)]">
                    {offer.publisher}
                  </p>

                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
                  <span>⌖ {offer.location}</span>
                  <span>◷ {offer.modality}</span>
                </div>

                <Link
                  href={`/ofertas/${offer.id}`}
                  className="mt-5 inline-flex items-center justify-center rounded-lg border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--background)]"
                >
                  Ver convocatoria
                  <span className="ml-2 text-[var(--secondary)]">→</span>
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
              Actualmente no existen oportunidades en esta categoría.
            </p>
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


