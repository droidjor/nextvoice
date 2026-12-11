
const communityFeatures = [
  {
    icon: "✎",
    title: "Experiencias",
    description:
      "Comparte historias y vivencias del mundo de la voz.",
  },
  {
    icon: "♫",
    title: "Audio y vídeo",
    description:
      "Muestra tus trabajos y comparte contenido multimedia.",
  },
  {
    icon: "♡",
    title: "Conversaciones",
    description:
      "Intercambia ideas y conecta con otras personas.",
  },
];

const communityActivities = [
  {
    icon: "▦",
    title: "Eventos",
    description:
      "Encuentros, jornadas y actividades relacionadas con el mundo de la voz.",
    label: "Próximamente",
  },
  {
    icon: "✦",
    title: "Retos creativos",
    description:
      "Propuestas diarias y semanales para poner a prueba nuestra creatividad.",
    label: "Próximamente",
  },
  {
    icon: "◎",
    title: "Actividades",
    description:
      "Iniciativas y propuestas para participar y compartir experiencias.",
    label: "Futuro",
  },
  {
    icon: "♡",
    title: "Encuentros",
    description:
      "Oportunidades para conocernos y conectar con otras personas del sector.",
    label: "Futuro",
  },
];

export default function ComunidadPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">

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
          con personas que viven y sienten el mundo de la voz.
        </p>
      </section>

      {/* ESPACIO PARA PUBLICAR */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">

        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--background)] text-xl text-[var(--secondary)]">
            ◎
          </div>

          <div>
            <h2 className="font-semibold text-[var(--foreground)]">
              ¿Qué quieres compartir?
            </h2>

            <p className="text-sm text-[var(--muted)]">
              Este espacio también es tuyo.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
          <p className="text-sm text-[var(--muted)]">
            Comparte una experiencia, un proyecto o algo
            interesante con la comunidad...
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <span className="text-lg text-[var(--secondary)]">▧</span>
            Fotografía
          </span>

          <span className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <span className="text-lg text-[var(--secondary)]">▷</span>
            Vídeo
          </span>

          <span className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <span className="text-lg text-[var(--secondary)]">♫</span>
            Audio
          </span>

          <span className="ml-auto rounded-lg bg-[var(--secondary)] px-4 py-2 text-xs font-medium text-white opacity-70">
            Próximamente
          </span>
        </div>

      </section>

      {/* MURO DE PUBLICACIONES */}
      <section className="space-y-4">

        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-[var(--foreground)]">
              Muro de la comunidad
            </h2>

            <p className="text-sm text-[var(--muted)]">
              Lo que ocurre en nuestro mundo.
            </p>
          </div>

          <span className="text-xs text-[var(--muted)]">
            Publicaciones
          </span>
        </div>

        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-6 py-12 text-center">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--background)] text-3xl text-[var(--secondary)]">
            ♡
          </div>

          <h3 className="text-lg font-semibold text-[var(--foreground)]">
            Aquí empieza nuestra historia.
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--muted)]">
            Estamos preparando este espacio para que puedas
            compartir tus experiencias, descubrir publicaciones
            y conversar con otras personas del mundo de la voz.
          </p>

          <p className="mt-4 text-xs font-medium text-[var(--secondary)]">
            Comunidad en construcción
          </p>

        </div>
      </section>

      {/* FORMAS DE PARTICIPAR */}
      <section className="space-y-4">

        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Un espacio para todos
          </h2>

          <p className="text-sm text-[var(--muted)]">
            Diferentes formas de compartir y participar.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          {communityFeatures.map((feature) => (
            <article
              key={feature.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--background)] text-xl text-[var(--secondary)]">
                {feature.icon}
              </div>

              <h3 className="font-semibold text-[var(--foreground)]">
                {feature.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {feature.description}
              </p>
            </article>
          ))}

        </div>
      </section>

      {/* EVENTOS Y ACTIVIDADES */}
      <section className="space-y-5">

        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
            MÁS ALLÁ DEL MURO
          </p>

          <h2 className="mt-2 text-xl font-semibold text-[var(--foreground)]">
            La comunidad también se mueve.
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Queremos que NextVoice sea un lugar para compartir,
            participar, aprender y encontrarnos.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {communityActivities.map((activity) => (
            <article
              key={activity.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-colors hover:border-[var(--secondary)]"
            >
              <div className="flex items-start justify-between gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-2xl text-[var(--secondary)]">
                  {activity.icon}
                </div>

                <span className="rounded-full bg-[var(--background)] px-3 py-1 text-xs text-[var(--muted)]">
                  {activity.label}
                </span>

              </div>

              <h3 className="mt-4 font-semibold text-[var(--foreground)]">
                {activity.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {activity.description}
              </p>
            </article>
          ))}

        </div>
      </section>

      {/* CIERRE */}
      <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

        <div className="flex items-start gap-4">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--background)] text-xl text-[var(--secondary)]">
            ✦
          </div>

          <div className="space-y-2">
            <h2 className="font-semibold text-[var(--foreground)]">
              El mundo de la voz tiene mucho que compartir.
            </h2>

            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Estamos construyendo un espacio donde profesionales
              y aficionados puedan encontrarse, compartir sus
              experiencias y disfrutar de su pasión.
            </p>
          </div>

        </div>

      </section>

    </div>
  );
}
