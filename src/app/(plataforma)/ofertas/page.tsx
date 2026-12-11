
const offerSections = [
  {
    title: "Convocatorias",
    description: "Descubre oportunidades profesionales.",
    active: true,
  },
  {
    title: "Mis candidaturas",
    description: "Consulta el estado de tus candidaturas.",
    active: false,
  },
];

export default function OfertasPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">

      {/* CABECERA */}
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          OPORTUNIDADES PROFESIONALES
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Convocatorias
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Encuentra proyectos, presenta tu candidatura
          y conecta con nuevas oportunidades en el mundo
          de la voz.
        </p>
      </section>

      {/* PUBLICAR CONVOCATORIA */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="max-w-xl space-y-2">
            <p className="text-sm font-semibold text-[var(--secondary)]">
              ¿BUSCAS TALENTO?
            </p>

            <h2 className="text-xl font-semibold text-[var(--foreground)]">
              Publica una convocatoria.
            </h2>

            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Comparte tu proyecto y recibe candidaturas
              de profesionales interesados.
            </p>
          </div>

          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-3xl text-[var(--secondary)]">
            +
          </div>

        </div>

        <p className="mt-5 text-xs text-[var(--muted)]">
          Espacio reservado para directores y estudios.
          Próximamente.
        </p>
      </section>

      {/* NAVEGACIÓN INTERNA */}
      <section className="space-y-4">

        <div className="flex flex-wrap gap-3">
          {offerSections.map((section) => (
            <div
              key={section.title}
              className={`rounded-xl border px-4 py-3 ${
                section.active
                  ? "border-[var(--secondary)] bg-[var(--surface)]"
                  : "border-[var(--border)] bg-[var(--background)]"
              }`}
            >
              <p className={`text-sm font-semibold ${
                section.active
                  ? "text-[var(--foreground)]"
                  : "text-[var(--muted)]"
              }`}>
                {section.title}
              </p>

              <p className="mt-1 text-xs text-[var(--muted)]">
                {section.description}
              </p>
            </div>
          ))}
        </div>

      </section>

      {/* LISTADO DE CONVOCATORIAS */}
      <section className="space-y-5">

        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Oportunidades abiertas
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Proyectos publicados por directores y estudios.
          </p>
        </div>

        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--background)] text-3xl text-[var(--secondary)]">
            ◎
          </div>

          <h3 className="text-lg font-semibold text-[var(--foreground)]">
            Aquí comienza tu próxima oportunidad.
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
            Estamos preparando este espacio para publicar
            convocatorias y conectar proyectos con
            profesionales del mundo de la voz.
          </p>

          <p className="mt-4 text-xs font-medium text-[var(--secondary)]">
            Convocatorias en preparación
          </p>

        </div>

      </section>

      {/* INFORMACIÓN SOBRE EL FUNCIONAMIENTO */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">

        <h2 className="font-semibold text-[var(--foreground)]">
          Un proceso claro y transparente.
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
          Consulta los requisitos de cada convocatoria,
          presenta tu candidatura y conoce su evolución.
          Cada profesional podrá consultar de forma privada
          el estado de sus procesos.
        </p>

      </section>

    </div>
  );
}
