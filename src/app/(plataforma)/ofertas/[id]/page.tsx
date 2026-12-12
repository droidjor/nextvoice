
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
    {
      label: "Tipo de trabajo",
      value: offer.projectType,
    },
    {
      label: "Ubicación",
      value: offer.location,
    },
    {
      label: "Modalidad",
      value: offer.modality,
    },
    {
      label: "Disponibilidad",
      value: offer.availability,
    },
    {
      label: "Fecha límite",
      value: offer.deadline,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">

      {/* VOLVER A CONVOCATORIAS */}
      <Link
        href="/ofertas"
        className="inline-flex items-center gap-2 text-sm font-medium text-[var(--secondary)] transition-opacity hover:opacity-70"
      >
        ← Volver a convocatorias
      </Link>

      {/* CABECERA */}
      <section className="space-y-5">

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--secondary)]">
            {offer.category}
          </span>

          <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--muted)]">
            Oportunidad profesional
          </span>

          <span className="rounded-full border border-[var(--border)] px-3 py-1 text-xs font-medium text-[var(--foreground)]">
            {offer.remuneration}
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
            {offer.title}
          </h1>

          <p className="text-sm text-[var(--muted)]">
            Publicado por {offer.publisher}
          </p>
        </div>

        <p className="max-w-3xl text-base leading-relaxed text-[var(--muted)]">
          {offer.description}
        </p>

      </section>

      {/* INFORMACIÓN DEL PROYECTO */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Información del proyecto
          </h2>

          <p className="text-sm text-[var(--muted)]">
            Características generales de la convocatoria.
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

      {/* CONDICIONES PROFESIONALES */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Condiciones profesionales
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Las convocatorias de NextVoice estarán orientadas
          exclusivamente a oportunidades profesionales remuneradas.
          Las condiciones económicas formarán parte de la información
          de cada proyecto.
        </p>

        <div className="mt-5 flex items-center gap-3 rounded-xl bg-[var(--background)] p-4">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-lg text-[var(--secondary)]">
            €
          </div>

          <div>
            <p className="text-sm font-semibold text-[var(--foreground)]">
              {offer.remuneration}
            </p>

            <p className="mt-1 text-xs text-[var(--muted)]">
              Condiciones económicas de la convocatoria.
            </p>
          </div>

        </div>

      </section>

      {/* PERFIL BUSCADO */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Perfil profesional buscado
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Requisitos indicados por la entidad responsable
          de la convocatoria.
        </p>

        <ul className="mt-6 space-y-4">

          {offer.requirements.map((requirement) => (
            <li
              key={requirement}
              className="flex items-start gap-3 text-sm text-[var(--foreground)]"
            >
              <span className="mt-0.5 text-[var(--secondary)]">
                ✓
              </span>

              {requirement}
            </li>
          ))}

        </ul>

      </section>

      {/* PRESENTAR CANDIDATURA */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

        <div className="max-w-2xl space-y-3">
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            ¿Te interesa este proyecto?
          </h2>

          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Presenta tu candidatura para que la entidad responsable
            pueda conocer tu perfil profesional y valorar tu
            participación en el proyecto.
          </p>
        </div>

        <button
          type="button"
          disabled
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-[var(--secondary)] px-6 py-3 text-sm font-medium text-white opacity-60"
        >
          Presentar candidatura · Próximamente
        </button>

        <p className="mt-3 text-xs text-[var(--muted)]">
          Esta funcionalidad estará disponible cuando se implemente
          el sistema de candidaturas.
        </p>

      </section>

    </div>
  );
}
