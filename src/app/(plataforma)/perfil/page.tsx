
const professionalCategories = [
  "Actor",
  "Locutor",
  "Director",
];

const featuredProjects = [
  {
    title: "Proyecto destacado",
    category: "Doblaje",
    year: "Año",
  },
  {
    title: "Proyecto destacado",
    category: "Locución",
    year: "Año",
  },
];

const professionalHistory = [
  {
    year: "2026",
    title: "Proyecto o producción",
    description: "Descripción breve del trabajo realizado.",
  },
  {
    year: "2025",
    title: "Proyecto o producción",
    description: "Descripción breve del trabajo realizado.",
  },
  {
    year: "2024",
    title: "Proyecto o producción",
    description: "Descripción breve del trabajo realizado.",
  },
];

export default function PerfilPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">

      {/* CABECERA */}
      <section className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          MI ESPACIO
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Tu perfil profesional.
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
          Tu identidad, tu trayectoria y tus trabajos.
          Un espacio para mostrar quién eres dentro
          del mundo de la voz.
        </p>
      </section>

      {/* IDENTIDAD */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[var(--background)] text-4xl text-[var(--secondary)]">
            <span aria-hidden="true">◎</span>
          </div>

          <div className="min-w-0 flex-1 space-y-2">

            <div>
              <h2 className="text-xl font-bold text-[var(--foreground)]">
                Tu nombre profesional
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)]">
                <span aria-hidden="true">⌖</span> Tu ciudad · Tu provincia
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {professionalCategories.map((category) => (
                <span
                  key={category}
                  className="rounded-full bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--secondary)]"
                >
                  {category}
                </span>
              ))}
            </div>

            <p className="text-xs text-[var(--muted)]">
              Vista de demostración · Sin datos reales
            </p>

          </div>
        </div>
      </section>

      {/* PRESENTACIÓN */}
      <section className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Presentación
          </h2>

          <p className="text-sm text-[var(--muted)]">
            Un espacio para contar tu historia profesional.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Aquí podrás escribir una presentación breve
            sobre ti, tu experiencia y tu relación con
            el mundo de la voz.
          </p>
        </div>
      </section>

      {/* PROYECTOS DESTACADOS */}
      <section className="space-y-4">

        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Proyectos destacados
          </h2>

          <p className="text-sm text-[var(--muted)]">
            Los trabajos que quieras destacar de tu trayectoria.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {featuredProjects.map((project, index) => (
            <article
              key={index}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--background)] text-xl text-[var(--secondary)]">
                <span aria-hidden="true">✦</span>
              </div>

              <h3 className="font-semibold text-[var(--foreground)]">
                {project.title}
              </h3>

              <p className="mt-1 text-sm text-[var(--muted)]">
                {project.category} · {project.year}
              </p>
            </article>
          ))}

        </div>
      </section>

      {/* TRAYECTORIA */}
      <section className="space-y-4">

        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Trayectoria profesional
          </h2>

          <p className="text-sm text-[var(--muted)]">
            Tus trabajos organizados cronológicamente.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">

          <div className="space-y-6">

            {professionalHistory.map((item, index) => (
              <article
                key={`${item.year}-${index}`}
                className="relative border-l-2 border-[var(--border)] pl-5"
              >
                <span className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[var(--secondary)]" />

                <p className="text-xs font-semibold text-[var(--secondary)]">
                  {item.year}
                </p>

                <h3 className="mt-1 font-semibold text-[var(--foreground)]">
                  {item.title}
                </h3>

                <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                  {item.description}
                </p>
              </article>
            ))}

          </div>
        </div>
      </section>

      {/* DEMOS */}
      <section className="space-y-4">

        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Demos y muestras de voz
          </h2>

          <p className="text-sm text-[var(--muted)]">
            Un espacio para compartir tus muestras de audio.
          </p>
        </div>

        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-8 text-center">

          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--background)] text-2xl text-[var(--secondary)]">
            ♫
          </div>

          <h3 className="font-medium text-[var(--foreground)]">
            Tu voz también tiene su espacio.
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
            Aquí podrás incorporar demos y muestras
            de audio para que otros profesionales
            puedan conocer tu trabajo.
          </p>

          <p className="mt-3 text-xs text-[var(--muted)]">
            Funcionalidad pendiente de desarrollo.
          </p>

        </div>
      </section>

    </div>
  );
}
