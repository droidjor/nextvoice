const professionalCategories = [
  {
    title: "Actor/Actriz de doblaje",
    description:
      "Intérpretes que dan vida a personajes y voces en producciones audiovisuales.",
    icon: "◉",
  },
  {
    title: "Locutor",
    description:
      "Profesionales de publicidad, narración, audiolibros y comunicación.",
    icon: "◌",
  },
  {
    title: "Director de doblaje",
    description:
      "Profesionales que dirigen interpretaciones y proyectos de doblaje.",
    icon: "◎",
  },
  {
    title: "Fans del doblaje",
    description:
      "Personas apasionadas por las voces, los actores y el mundo del doblaje.",
    icon: "♡",
  },
];

export default function ProfesionalesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* CABECERA */}
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          EXPLORAR
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Personas que dan voz al mundo.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Descubre profesionales del doblaje y la locución,
          conoce sus trabajos y conecta con una comunidad
          que comparte tu pasión por las voces.
        </p>
      </section>

      {/* BÚSQUEDA */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
        <h2 className="font-semibold text-[var(--foreground)]">
          Encuentra personas
        </h2>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Próximamente podrás buscar por nombre,
          especialidad y ubicación.
        </p>

        <div className="mt-5">
          <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--muted)]">
            <span aria-hidden="true">⌕</span>
            <span>Buscar personas...</span>
          </div>
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Descubre nuestra comunidad
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Profesionales y aficionados unidos por el mundo de la voz.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {professionalCategories.map((category) => (
            <article
              key={category.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--secondary)]"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--background)] text-2xl text-[var(--secondary)]">
                {category.icon}
              </div>

              <h3 className="font-semibold text-[var(--foreground)]">
                {category.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {category.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* DIRECTORIO */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Directorio NextVoice
        </h2>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
          <p className="font-medium text-[var(--foreground)]">
            Cada voz tiene una historia.
          </p>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Aquí podrás descubrir perfiles profesionales,
            conocer trayectorias, escuchar demos y conectar
            con personas del mundo del doblaje.
          </p>
        </div>
      </section>

    </div>
  );
}
