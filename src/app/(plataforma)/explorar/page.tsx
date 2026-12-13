import Link from "next/link";

import PageHeader from "@/components/ui/PageHeader";
import SectionHeader from "@/components/ui/SectionHeader";

const explorationAreas = [
  {
    title: "Profesionales",
    description:
      "Descubre actores de doblaje, locutores, directores y personas apasionadas por el mundo de la voz.",
    href: "/explorar/profesionales",
    icon: "◎",
    label: "Talento y personas",
  },
  {
    title: "Estudios y empresas",
    description:
      "Conoce estudios de doblaje, productoras y empresas relacionadas con el sector.",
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

      <PageHeader
        eyebrow="BIENVENIDO A NEXTVOICE"
        title="El mundo de la voz, conectado."
        description="Descubre profesionales, encuentra estudios y forma parte de una comunidad que comparte tu pasión por la voz."
      />

      <section className="space-y-5">
        <SectionHeader
          title="Explora NextVoice"
          description="Todo lo que necesitas para descubrir y conectar con el sector."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {explorationAreas.map((area) => (
            <Link
              key={area.href}
              href={area.href}
              className="group flex flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--secondary)] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--secondary)]"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--background)] text-2xl text-[var(--secondary)]">
                {area.icon}
              </div>

              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-[var(--secondary)]">
                {area.label}
              </p>

              <h2 className="text-lg font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--secondary)]">
                {area.title}
              </h2>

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

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
            NEXTVOICE
          </p>

          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Cada voz tiene algo que aportar.
          </h2>

          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Un punto de encuentro para profesionales, estudios y
            apasionados por el doblaje y la locución.
          </p>
        </div>
      </section>

    </div>
  );
}
