
import Link from "next/link";

const quickAccessItems = [
  {
    title: "Explorar",
    description: "Descubre profesionales y conecta con el mundo de la voz.",
    href: "/explorar",
    icon: "⌕",
  },
  {
    title: "Ofertas",
    description: "Encuentra oportunidades profesionales.",
    href: "/ofertas",
    icon: "▤",
  },
  {
    title: "Mi perfil",
    description: "Prepara y gestiona tu presencia profesional.",
    href: "/perfil",
    icon: "◎",
  },
  {
    title: "Comunidad",
    description: "Descubre publicaciones y conecta con otras personas.",
    href: "/explorar",
    icon: "♧",
  },
];

export default function InicioPage() {
  return (
    <main className="mx-auto w-full max-w-6xl space-y-10">

      {/* BIENVENIDA */}
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          NEXTVOICE
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          ¡Bienvenido a NextVoice!
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Tu espacio profesional para conectar con el mundo de la voz.
          Descubre oportunidades, conoce profesionales y forma parte
          de una comunidad que comparte tu pasión.
        </p>
      </section>

      {/* ACCESOS RÁPIDOS */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Accesos rápidos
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
              className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 transition-colors hover:border-[var(--secondary)] hover:bg-[var(--background)]"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--background)] text-2xl text-[var(--secondary)]">
                {item.icon}
              </div>

              <h3 className="font-semibold text-[var(--foreground)] group-hover:text-[var(--secondary)]">
                {item.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {item.description}
              </p>
            </Link>
          ))}

        </div>
      </section>

      {/* ACTIVIDAD RECIENTE */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Actividad reciente
        </h2>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="text-sm text-[var(--muted)]">
            Aquí aparecerá tu actividad en NextVoice.
          </p>
        </div>
      </section>

      {/* NOTIFICACIONES */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-[var(--foreground)]">
          Notificaciones
        </h2>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <p className="text-sm text-[var(--muted)]">
            Aquí aparecerán tus avisos y novedades.
          </p>
        </div>
      </section>

    </main>
  );
}
