import Link from "next/link";
import Brand from "@/components/ui/Brand";

const professionalAreas = [
  {
    number: "01",
    title: "Profesionales",
    description:
      "Actores y actrices de doblaje, locutores, técnicos de sonido, traductores y ajustadores.",
  },
  {
    number: "02",
    title: "Directores",
    description:
      "Encuentra talento, descubre nuevas voces y conecta con profesionales del sector.",
  },
  {
    number: "03",
    title: "Organizaciones",
    description:
      "Estudios, escuelas y sindicatos del mundo de la voz.",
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
      <header className="nv-top">
        <div className="nv-wrap">
          <Brand />
          <Link className="nv-enter" href="/login">Entrar</Link>
        </div>
      </header>
      <section className="nv-wrap nv-cover nv-home">
        <div className="nv-copy">
          <span className="nv-eyebrow">NextVoice · The Voice Network</span>
          <h1>El mundo de la voz, conectado.</h1>
          <p>Descubre quién está detrás de cada personaje y conoce a quienes hacen posible el doblaje.</p>
          <div className="nv-actions">
            <Link href="/registro" className="nv-action">Crear cuenta</Link>
            <Link href="/archivo" className="nv-outline">Consultar el Archivo</Link>
          </div>
        </div>
      </section>

      {/* ÁREAS DE LA PLATAFORMA */}
      <section
        id="profesionales"
        className="mx-auto nv-wrap py-12"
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

      {/* PIE DE PÁGINA */}
      <footer className="bg-[var(--surface)] px-6 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-lg font-bold">
            NEXT<span className="text-[var(--secondary)]">VOICE</span>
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
