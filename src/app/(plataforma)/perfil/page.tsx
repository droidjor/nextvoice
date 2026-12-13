
const professionalCategories = [
  "Actor de doblaje",
  "Locutor",
  "Director",
];

const featuredProjects = [
  {
    title: "Proyecto destacado",
    category: "Doblaje audiovisual",
    year: "2026",
    description: "Producción y trabajo interpretativo.",
  },
  {
    title: "Proyecto destacado",
    category: "Locución comercial",
    year: "2025",
    description: "Proyecto de comunicación y publicidad.",
  },
];

const professionalHistory = [
  {
    year: "2026",
    title: "Proyecto audiovisual",
    description: "Participación en una producción de doblaje.",
  },
  {
    year: "2025",
    title: "Proyecto de locución",
    description: "Trabajo profesional de locución.",
  },
  {
    year: "2024",
    title: "Inicio de trayectoria",
    description: "Primeros proyectos y experiencias profesionales.",
  },
];

const profileSections = [
  { label: "Presentación", id: "presentacion" },
  { label: "Proyectos", id: "proyectos" },
  { label: "Trayectoria", id: "trayectoria" },
  { label: "Demos", id: "demos" },
];

export default function PerfilPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">

      {/* CABECERA */}
      <section className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--secondary)]">
          MI ESPACIO
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Tu perfil profesional.
        </h1>

        <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted)] md:text-base">
          Tu identidad, tu trayectoria y tus trabajos.
          Un espacio para mostrar quién eres dentro del
          mundo de la voz.
        </p>
      </section>

      {/* IDENTIDAD */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">

        <div className="h-28 bg-gradient-to-r from-[var(--primary)] via-[var(--secondary)] to-[var(--primary)] md:h-36" />

        <div className="px-5 pb-6 md:px-8">

          <div className="-mt-12 flex flex-col gap-5 sm:flex-row sm:items-end">

            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border-4 border-[var(--surface)] bg-[var(--background)] text-4xl text-[var(--secondary)]">
              ◎
            </div>

            <div className="min-w-0 flex-1 pt-2">
              <h2 className="text-xl font-bold text-[var(--foreground)] md:text-2xl">
                Tu nombre profesional
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Tu ciudad · Tu provincia
              </p>
            </div>

            <span className="w-fit rounded-full bg-[var(--background)] px-3 py-2 text-xs font-semibold text-[var(--secondary)]">
              Perfil de demostración
            </span>

          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {professionalCategories.map((category) => (
              <span
                key={category}
                className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--muted)]"
              >
                {category}
              </span>
            ))}
          </div>

        </div>
      </section>

      {/* CUERPO */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">

        {/* CONTENIDO PRINCIPAL */}
        <div className="min-w-0 space-y-6">

          {/* PRESENTACIÓN */}
          <section
            id="presentacion"
            className="scroll-mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--secondary)]">
              SOBRE MÍ
            </p>

            <h2 className="mt-2 text-xl font-bold text-[var(--foreground)]">
              Presentación
            </h2>

            <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
              Aquí podrás presentar tu trayectoria,
              explicar tu experiencia y compartir
              tu relación con el mundo de la voz.
            </p>
          </section>

          {/* PROYECTOS */}
          <section
            id="proyectos"
            className="scroll-mt-8 space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[var(--secondary)]">
                TRABAJOS
              </p>

              <h2 className="mt-2 text-xl font-bold text-[var(--foreground)]">
                Proyectos destacados
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Una selección de trabajos de tu trayectoria.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {featuredProjects.map((project) => (
                <article
                  key={project.title + project.category}
                  className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-5"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface)] text-xl text-[var(--secondary)]">
                    ✦
                  </div>

                  <h3 className="font-semibold text-[var(--foreground)]">
                    {project.title}
                  </h3>

                  <p className="mt-2 text-sm text-[var(--secondary)]">
                    {project.category}
                  </p>

                  <p className="mt-2 text-xs text-[var(--muted)]">
                    {project.year}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                    {project.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* TRAYECTORIA */}
          <section
            id="trayectoria"
            className="scroll-mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--secondary)]">
              EXPERIENCIA
            </p>

            <h2 className="mt-2 text-xl font-bold text-[var(--foreground)]">
              Trayectoria profesional
            </h2>

            <div className="mt-7 space-y-7">
              {professionalHistory.map((item, index) => (
                <article
                  key={`${item.year}-${index}`}
                  className="relative border-l border-[var(--border)] pl-6"
                >
                  <span className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-[var(--secondary)]" />

                  <p className="text-xs font-bold text-[var(--secondary)]">
                    {item.year}
                  </p>

                  <h3 className="mt-1 font-semibold text-[var(--foreground)]">
                    {item.title}
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* DEMOS */}
          <section
            id="demos"
            className="scroll-mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-[var(--secondary)]">
              MUESTRAS DE VOZ
            </p>

            <h2 className="mt-2 text-xl font-bold text-[var(--foreground)]">
              Demos y audio
            </h2>

            <div className="mt-5 rounded-xl border border-dashed border-[var(--border)] bg-[var(--background)] p-8 text-center">
              <div className="text-3xl text-[var(--secondary)]">
                ♫
              </div>

              <h3 className="mt-3 font-semibold text-[var(--foreground)]">
                Tu voz merece ser escuchada.
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
                Aquí podrás incorporar demos, muestras
                de voz y material sonoro de tu trabajo.
              </p>

              <p className="mt-4 text-xs text-[var(--muted)]">
                Sistema de audio pendiente de implementación.
              </p>
            </div>
          </section>

        </div>

        {/* NAVEGACIÓN LATERAL */}
        <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="font-semibold text-[var(--foreground)]">
              En este perfil
            </h2>

            <nav className="mt-4 space-y-1">
              {profileSections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="block rounded-lg px-3 py-2.5 text-sm text-[var(--muted)] transition-colors hover:bg-[var(--background)] hover:text-[var(--secondary)]"
                >
                  {section.label}
                  <span className="float-right">→</span>
                </a>
              ))}
            </nav>
          </section>

          <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--background)] text-xl text-[var(--secondary)]">
              ✦
            </div>

            <h3 className="mt-4 font-semibold text-[var(--foreground)]">
              Tu identidad en NextVoice
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Un espacio para reunir tu trabajo,
              compartir tu talento y conectar
              con el sector profesional.
            </p>
          </section>

        </aside>

      </div>
    </div>
  );
}
