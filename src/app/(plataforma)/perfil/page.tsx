
import Link from "next/link";

const profileSections = [
  {
    title: "Mi presentación",
    description:
      "Cuéntale a la comunidad quién eres y cuál es tu relación con el mundo de la voz.",
    icon: "◎",
    status: "Pendiente",
  },
  {
    title: "Experiencia profesional",
    description:
      "Añade tu trayectoria, proyectos y trabajos más destacados.",
    icon: "▤",
    status: "Pendiente",
  },
  {
    title: "Demos y muestras de voz",
    description:
      "Prepara un espacio para compartir tus trabajos y muestras de audio.",
    icon: "♫",
    status: "Pendiente",
  },
  {
    title: "Mi perfil público",
    description:
      "Descubre cómo se presentará tu perfil al resto de NextVoice.",
    icon: "◉",
    status: "Próximamente",
  },
];

export default function PerfilPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* CABECERA */}
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          MI ESPACIO
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Tu voz, tu trayectoria.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Este es tu espacio personal en NextVoice.
          Aquí podrás construir tu identidad, compartir
          tu experiencia y preparar tu presentación
          para conectar con el mundo de la voz.
        </p>
      </section>

      {/* IDENTIDAD */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[var(--background)] text-3xl text-[var(--secondary)]">
            ◎
          </div>

          <div className="flex-1 space-y-2">
            <h2 className="text-xl font-semibold text-[var(--foreground)]">
              Tu identidad profesional
            </h2>

            <p className="text-sm leading-relaxed text-[var(--muted)]">
              Todavía no has configurado tu presentación.
              Pronto podrás añadir tu nombre artístico,
              fotografía, especialidad y ubicación.
            </p>

            <div className="pt-1">
              <span className="inline-flex rounded-full bg-[var(--background)] px-3 py-1 text-xs font-medium text-[var(--secondary)]">
                Perfil por configurar
              </span>
            </div>
          </div>

        </div>
      </section>

      {/* APARTADOS DEL PERFIL */}
      <section className="space-y-5">

        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Construye tu perfil
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Prepara poco a poco tu espacio dentro de NextVoice.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {profileSections.map((section) => (
            <article
              key={section.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--background)] text-2xl text-[var(--secondary)]">
                {section.icon}
              </div>

              <div className="flex items-start justify-between gap-3">
                <h3 className="font-semibold text-[var(--foreground)]">
                  {section.title}
                </h3>

                <span className="shrink-0 rounded-full bg-[var(--background)] px-2 py-1 text-xs text-[var(--muted)]">
                  {section.status}
                </span>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
                {section.description}
              </p>
            </article>
          ))}

        </div>
      </section>

      {/* COMUNIDAD */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="space-y-2">
            <h2 className="text-lg font-semibold text-[var(--foreground)]">
              Tu próximo paso está en la comunidad.
            </h2>

            <p className="max-w-xl text-sm leading-relaxed text-[var(--muted)]">
              Descubre profesionales, comparte tu pasión
              y conecta con otras personas del mundo de la voz.
            </p>
          </div>

          <Link
            href="/explorar"
            className="inline-flex w-fit items-center justify-center rounded-lg bg-[var(--secondary)] px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90"
          >
            Explorar NextVoice
          </Link>

        </div>
      </section>

    </div>
  );
}
