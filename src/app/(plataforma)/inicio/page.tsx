

import Link from "next/link";

const quickAccessItems = [
  {
    title: "Explorar",
    description: "Descubre profesionales del mundo de la voz.",
    href: "/explorar",
    icon: "users",
  },
  {
    title: "Ofertas",
    description: "Encuentra nuevas oportunidades profesionales.",
    href: "/ofertas",
    icon: "briefcase-business",
  },
  {
    title: "Mi perfil",
    description: "Construye tu identidad profesional.",
    href: "/perfil",
    icon: "user-round",
  },
  {
    title: "Comunidad",
    description: "Comparte, descubre y conecta.",
    href: "/explorar",
    icon: "messages-square",
  },
];

export default function InicioPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* BIENVENIDA */}
      <section className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          TU ESPACIO EN NEXTVOICE
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Bienvenido al mundo de la voz.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Un espacio para descubrir talento, encontrar oportunidades
          y conectar con profesionales que comparten tu pasión.
        </p>
      </section>

      {/* PRESENTACIÓN DESTACADA */}
      <section className="overflow-hidden rounded-2xl bg-[var(--primary)] px-6 py-9 text-white md:px-10 md:py-12">
        <div className="max-w-2xl space-y-5">
          <p className="text-sm font-medium uppercase tracking-widest text-blue-200">
            NEXTVOICE
          </p>

          <h2 className="text-2xl font-bold leading-tight md:text-3xl">
            Tu talento tiene un lugar aquí.
          </h2>

          <p className="max-w-xl text-sm leading-relaxed text-slate-200 md:text-base">
            Conecta con actores, locutores, directores y estudios.
            Descubre nuevas posibilidades dentro del sector de la voz.
          </p>

          <Link
            href="/explorar"
            className="inline-flex items-center rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[var(--primary)] transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Descubrir profesionales
            <span className="ml-2" aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      {/* ACCESOS RÁPIDOS */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            ¿Qué quieres hacer hoy?
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Accede directamente a las principales áreas de NextVoice.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

          {quickAccessItems.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--secondary)] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--secondary)]"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--background)] text-[var(--secondary)]">
                {item.icon === "users" && (
                  <span aria-hidden="true">◎</span>
                )}
                {item.icon === "briefcase-business" && (
                  <span aria-hidden="true">▤</span>
                )}
                {item.icon === "user-round" && (
                  <span aria-hidden="true">○</span>
                )}
                {item.icon === "messages-square" && (
                  <span aria-hidden="true">✧</span>
                )}
              </div>

              <h3 className="font-semibold text-[var(--foreground)] transition-colors group-hover:text-[var(--secondary)]">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {item.description}
              </p>

              <span className="mt-4 inline-block text-sm font-medium text-[var(--secondary)]">
                Acceder →
              </span>
            </Link>
          ))}

        </div>
      </section>

      {/* ACTIVIDAD */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Tu actividad
        </h2>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Aquí podrás consultar tu actividad reciente en NextVoice.
          </p>
        </div>
      </section>

      {/* NOTIFICACIONES */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Notificaciones
        </h2>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="text-sm leading-relaxed text-[var(--muted)]">
            Aquí aparecerán tus avisos y novedades importantes.
          </p>
        </div>
      </section>

    </div>
  );
}
