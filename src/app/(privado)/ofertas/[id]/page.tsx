import Link from "next/link";
import { notFound } from "next/navigation";
import { getOfferById } from "@/data/offers";

interface ConvocatoriaDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ConvocatoriaDetailPage({
  params,
}: ConvocatoriaDetailPageProps) {
  const { id } = await params;
  const offer = getOfferById(id);

  if (!offer) {
    notFound();
  }

  const projectDetails = [
    { label: "Tipo de trabajo", value: offer.projectType },
    { label: "Ubicación", value: offer.location },
    { label: "Modalidad", value: offer.modality },
    { label: "Disponibilidad", value: offer.availability },
    { label: "Fecha límite", value: offer.deadline },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">

      {/* VOLVER */}
      <Link
        href="/ofertas"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--secondary)] transition-opacity hover:opacity-70"
      >
        ← Volver a convocatorias
      </Link>

      {/* CABECERA */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-10">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-[var(--secondary)] opacity-[0.07] blur-3xl" />

        <div className="relative space-y-6">
          <div className="flex flex-wrap items-center gap-2">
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

            <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--muted)]">
              Oportunidad profesional
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="max-w-3xl text-3xl font-bold leading-tight tracking-tight text-[var(--foreground)] md:text-4xl">
              {offer.title}
            </h1>

            <div className="space-y-1">
              <p className="font-semibold text-[var(--secondary)]">
                {offer.publisher}
              </p>

              <p className="text-sm text-[var(--muted)]">
                {offer.publisherType}
              </p>
            </div>
          </div>

          <p className="max-w-3xl text-base leading-relaxed text-[var(--muted)]">
            {offer.description}
          </p>
        </div>
      </section>

      {/* INFORMACIÓN DEL PROYECTO */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
            INFORMACIÓN GENERAL
          </p>

          <h2 className="text-xl font-bold text-[var(--foreground)]">
            El proyecto
          </h2>

          <p className="text-sm text-[var(--muted)]">
            Características de la convocatoria.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          {projectDetails.map((detail) => (
            <div key={detail.label} className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                {detail.label}
              </p>

              <p className="text-sm font-medium text-[var(--foreground)]">
                {detail.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CONDICIONES ECONÓMICAS */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
          TRANSPARENCIA PROFESIONAL
        </p>

        <h2 className="mt-2 text-xl font-bold text-[var(--foreground)]">
          Condiciones económicas
        </h2>

        <div className="mt-5 flex items-start gap-4 rounded-xl bg-[var(--background)] p-5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-xl font-semibold text-[var(--secondary)]">
            €
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-[var(--foreground)]">
              {offer.remuneration}
            </p>

            <p className="text-sm leading-relaxed text-[var(--muted)]">
              {offer.remunerationDetails}
            </p>
          </div>
        </div>
      </section>

      {/* REQUISITOS */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
          PERFIL SOLICITADO
        </p>

        <h2 className="mt-2 text-xl font-bold text-[var(--foreground)]">
          Requisitos profesionales
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Condiciones y requisitos establecidos por {offer.publisher}.
        </p>

        <ul className="mt-6 space-y-4">
          {offer.requirements.map((requirement) => (
            <li
              key={requirement}
              className="flex items-start gap-3 text-sm leading-relaxed text-[var(--foreground)]"
            >
              <span className="mt-0.5 font-bold text-[var(--secondary)]">
                ✓
              </span>

              {requirement}
            </li>
          ))}
        </ul>
      </section>

      {/* CANDIDATURA */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--secondary)]">
          SIGUIENTE PASO
        </p>

        <h2 className="mt-2 text-xl font-bold text-[var(--foreground)]">
          ¿Te interesa este proyecto?
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          Próximamente podrás presentar tu candidatura desde
          NextVoice y compartir tu perfil profesional directamente
          con la entidad convocante.
        </p>

        <button
          type="button"
          disabled
          className="mt-6 inline-flex cursor-not-allowed items-center justify-center rounded-xl bg-[var(--secondary)] px-6 py-3 text-sm font-semibold text-white opacity-60"
        >
          Presentar candidatura · Próximamente
        </button>

        <p className="mt-3 text-xs text-[var(--muted)]">
          El sistema de candidaturas todavía no está habilitado.
        </p>
      </section>

      {/* REGRESO */}
      <div className="pb-4">
        <Link
          href="/ofertas"
          className="text-sm font-semibold text-[var(--secondary)] hover:underline"
        >
          ← Volver a todas las convocatorias
        </Link>
      </div>
    </div>
  );
}
