
import Link from "next/link";

const professionalAreas = [
  {
    number: "01",
    title: "Profesionales",
    description:
      "Actores de doblaje, locutores y profesionales de la voz. Un espacio para mostrar tu talento y trayectoria.",
  },
  {
    number: "02",
    title: "Directores",
    description:
      "Encuentra talento, descubre nuevas voces y conecta con profesionales del sector.",
  },
  {
    number: "03",
    title: "Estudios",
    description:
      "Gestiona tu presencia profesional y conecta con las personas que forman parte de tus proyectos.",
  },
  {
    number: "04",
    title: "Comunidad",
    description:
      "Comparte experiencias, descubre trabajos y conecta con otras personas apasionadas por la voz.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* CABECERA */}
      <header className="border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            href="/"
            className="text-2xl font-bold tracking-tight text-[var(--primary)]"
          >
            NEXT<span className="text-[var(--secondary)]">VOICE</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            <Link href="#inicio" className="hover:text-[var(--secondary)]">
              Inicio
            </Link>
            <Link href="#explorar" className="hover:text-[var(--secondary)]">
              Explorar
            </Link>
            <Link href="#ofertas" className="hover:text-[var(--secondary)]">
              Ofertas
            </Link>
          </nav>

          <Link
            href="#profesionales"
            className="rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Descubrir NextVoice
          </Link>
        </div>
      </header>

      {/* PRESENTACIÓN PRINCIPAL */}
      <section
        id="inicio"
        className="bg-[var(--primary)] px-6 py-28 text-white md:py-36"
      >
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="mb-6 text-sm font-semibold uppercase tracking-[0.25em] text-blue-300">
              El mundo de la voz, conectado
            </p>

            <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
              El talento de la voz tiene su lugar.
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-8 text-slate-300">
              Una plataforma que conecta actores, locutores, directores,
              estudios y personas apasionadas por el mundo de la voz.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="#explorar"
                className="rounded-lg bg-[var(--secondary)] px-7 py-4 font-semibold text-white transition hover:opacity-90"
              >
                Explorar NextVoice
              </Link>

              <Link
                href="#profesionales"
                className="rounded-lg border border-slate-500 px-7 py-4 font-semibold text-white transition hover:bg-white/10"
              >
                Conocer la plataforma
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ÁREAS DE LA PLATAFORMA */}
      <section
        id="profesionales"
        className="mx-auto max-w-7xl px-6 py-24"
      >
        <div className="mb-14 max-w-2xl">
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[var(--secondary)]">
            Un mismo espacio
          </p>

          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
            Todo el universo de la voz.
          </h2>

          <p className="mt-5 leading-7 text-[var(--muted)]">
            Diferentes perfiles, distintas necesidades y una misma pasión:
            conectar a las personas que dan vida a las voces.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {professionalAreas.map((area) => (
            <article
              key={area.number}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-7 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <span className="text-sm font-bold text-[var(--secondary)]">
                {area.number}
              </span>

              <h3 className="mt-6 text-xl font-bold">
                {area.title}
              </h3>

              <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
                {area.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* OPORTUNIDADES */}
      <section
        id="ofertas"
        className="border-y border-[var(--border)] bg-[var(--surface)] px-6 py-24"
      >
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-2xl">
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-[var(--secondary)]">
              Nuevas oportunidades
            </p>

            <h2 className="text-3xl font-bold md:text-4xl">
              Tu próximo proyecto puede empezar aquí.
            </h2>

            <p className="mt-5 leading-7 text-[var(--muted)]">
              Un espacio para descubrir proyectos profesionales y conectar
              con las personas que buscan nuevas voces.
            </p>
          </div>

          <Link
            href="#inicio"
            className="inline-flex w-fit rounded-lg bg-[var(--primary)] px-7 py-4 font-semibold text-white transition hover:opacity-90"
          >
            Conocer NextVoice
          </Link>
        </div>
      </section>

      {/* PIE DE PÁGINA */}
      <footer className="bg-[var(--primary)] px-6 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-lg font-bold">
            NEXT<span className="text-blue-300">VOICE</span>
          </p>

          <p className="text-sm text-slate-400">
            Conectando el mundo de la voz.
          </p>

          <p className="text-xs text-slate-500">
            © 2026 NextVoice
          </p>
        </div>
      </footer>
    </main>
  );
}
