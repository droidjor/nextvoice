
const communitySections = [
  {
    title: "Publicaciones",
    description:
      "Comparte experiencias, proyectos, opiniones y momentos relacionados con el mundo de la voz.",
    icon: "✎",
  },
  {
    title: "Conversaciones",
    description:
      "Intercambia ideas, descubre otros puntos de vista y conversa con personas del sector.",
    icon: "♡",
  },
  {
    title: "Actualidad",
    description:
      "Mantente al día de las novedades, acontecimientos y noticias del mundo del doblaje.",
    icon: "◷",
  },
];

export default function ComunidadPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* CABECERA */}
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          COMUNIDAD NEXTVOICE
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Un mundo de voces. Una misma pasión.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Un espacio para compartir, descubrir y conectar
          con personas que sienten pasión por el doblaje
          y el mundo de la voz.
        </p>
      </section>

      {/* INVITACIÓN A PARTICIPAR */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-semibold text-[var(--secondary)]">
            ESTE ESPACIO ES TUYO
          </p>

          <h2 className="text-xl font-semibold text-[var(--foreground)] md:text-2xl">
            Las mejores historias también merecen ser escuchadas.
          </h2>

          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Comparte lo que haces, descubre el trabajo de
            otras personas y participa en una comunidad
            que crece alrededor de la voz.
          </p>
        </div>
      </section>

      {/* ÁREAS DE COMUNIDAD */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Descubre la comunidad
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Diferentes formas de participar y conectar.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {communitySections.map((section) => (
            <article
              key={section.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--secondary)]"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--background)] text-2xl text-[var(--secondary)]">
                {section.icon}
              </div>

              <h3 className="font-semibold text-[var(--foreground)]">
                {section.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {section.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* ACTIVIDAD */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Actividad de la comunidad
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Un futuro espacio para compartir lo que ocurre en NextVoice.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--background)] text-xl text-[var(--secondary)]">
              ♡
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-[var(--foreground)]">
                Aquí empieza la conversación.
              </h3>

              <p className="text-sm leading-relaxed text-[var(--muted)]">
                Próximamente podrás descubrir publicaciones,
                compartir experiencias e interactuar con
                profesionales y aficionados del mundo de la voz.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
