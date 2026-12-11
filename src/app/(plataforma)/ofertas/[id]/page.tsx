import Link from "next/link";

const requirements = [ "Experiencia en interpretación de voz.", "Disponibilidad para las fechas del proyecto.", "Enviar una muestra de voz o demo.", ];

export default function ConvocatoriaDetailPage() { return ( <div className="mx-auto w-full max-w-5xl space-y-8">

  {/* VOLVER */}
  <Link
    href="/ofertas"
    className="inline-flex items-center gap-2 text-sm font-medium text-[var(--secondary)] transition-opacity hover:opacity-70"
  >
    ← Volver a convocatorias
  </Link>

  {/* CABECERA */}
  <section className="space-y-4">
    <div className="flex flex-wrap items-center gap-3">
      <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--secondary)]">
        Doblaje
      </span>

      <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--muted)]">
        Convocatoria abierta
      </span>
    </div>

    <div className="space-y-2">
      <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
        Proyecto de doblaje
      </h1>

      <p className="text-sm text-[var(--muted)]">
        Publicada por Estudio de ejemplo · Hace 2 días
      </p>
    </div>

    <p className="max-w-3xl text-base leading-relaxed text-[var(--muted)]">
      Buscamos profesionales para participar en un nuevo
      proyecto de doblaje. Si tienes experiencia interpretativa
      y disponibilidad, nos gustaría conocer tu trabajo.
    </p>
  </section>

  {/* INFORMACIÓN DEL PROYECTO */}
  <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
    <h2 className="text-lg font-semibold text-[var(--foreground)]">
      Información del proyecto
    </h2>

    <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Tipo de trabajo
        </p>
        <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
          Doblaje audiovisual
        </p>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Modalidad
        </p>
        <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
          Presencial / Estudio
        </p>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Disponibilidad
        </p>
        <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
          Por concretar
        </p>
      </div>

      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--muted)]">
          Fecha límite
        </p>
        <p className="mt-1 text-sm font-medium text-[var(--foreground)]">
          Por determinar
        </p>
      </div>

    </div>
  </section>

  {/* REQUISITOS */}
  <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
    <h2 className="text-lg font-semibold text-[var(--foreground)]">
      Perfil buscado
    </h2>

    <p className="mt-2 text-sm text-[var(--muted)]">
      Estos son los requisitos indicados por quien publica
      la convocatoria.
    </p>

    <ul className="mt-5 space-y-3">
      {requirements.map((requirement) => (
        <li
          key={requirement}
          className="flex items-start gap-3 text-sm text-[var(--foreground)]"
        >
          <span className="text-[var(--secondary)]">✓</span>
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
        Presenta tu candidatura para que el responsable
        del proyecto pueda valorar tu perfil.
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
      La presentación de candidaturas estará disponible
      cuando se implemente el sistema de convocatorias.
    </p>
  </section>

</div>


); }