

import Link from "next/link";

const explorationAreas = [
  {
    title: "Profesionales",
    description:
      "Conoce actores, actrices de doblaje, locutores, directores y otros profesionales de la voz.",
    href: "/explorar/profesionales",
    icon: "◎",
    label: "Talento y profesionales",
  },
  {
    title: "Estudios y empresas",
    description:
      "Descubre estudios de grabación, productoras y empresas relacionadas con el sector.",
    href: "/explorar/estudios",
    icon: "▣",
    label: "El sector profesional",
  },
  {
    title: "Comunidad",
    description:
      "Comparte experiencias, descubre novedades y conecta con otras personas del mundo de la voz.",
    href: "/explorar/comunidad",
    icon: "♡",
    label: "Personas y experiencias",
  },
];

export default function ExplorarPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* CABECERA */}
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          DESCUBRE NEXTVOICE
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Explora el mundo de la voz.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Encuentra profesionales, descubre estudios y forma
          parte de una comunidad que comparte tu pasión por
          la voz.
        </p>
      </section>

      {/* ÁREAS PRINCIPALES */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            ¿Qué quieres descubrir?
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Explora las diferentes áreas de NextVoice.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {explorationAreas.map((area) => (
            <Link
              key={area.title}
              href={area.href}
              className="group flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--secondary)] hover:bg-[var(--background)]"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--background)] text-2xl text-[var(--secondary)]">
                {area.icon}
              </div>

              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--secondary)]">
                {area.label}
              </p>

              <h3 className="text-lg font-semibold text-[var(--foreground)] group-hover:text-[var(--secondary)]">
                {area.title}
              </h3>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-[var(--muted)]">
                {area.description}
              </p>

              <span className="mt-6 text-sm font-medium text-[var(--secondary)]">
                Descubrir →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* COMUNIDAD */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            La comunidad NextVoice
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Un espacio para compartir y conectar con el sector.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl space-y-2">
              <h3 className="text-lg font-semibold text-[var(--foreground)]">
                El mundo de la voz también se construye en comunidad.
              </h3>

              <p className="text-sm leading-relaxed text-[var(--muted)]">
                Comparte conocimientos, descubre experiencias
                y mantente conectado con las personas que forman
                parte de esta profesión.
              </p>
            </div>

            <Link
              href="/explorar/comunidad"
              className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--secondary)] px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
            >
              Descubrir comunidad →
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
