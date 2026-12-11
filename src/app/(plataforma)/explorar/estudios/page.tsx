
const businessCategories = [
  {
    title: "Estudios de doblaje",
    description:
      "Descubre estudios especializados en doblaje y producción de voces.",
    icon: "▣",
  },
  {
    title: "Productoras",
    description:
      "Conoce empresas que desarrollan y producen proyectos audiovisuales.",
    icon: "▶",
  },
  {
    title: "Empresas del sector",
    description:
      "Encuentra empresas relacionadas con el doblaje, la locución y la industria de la voz.",
    icon: "◇",
  },
];

export default function EstudiosPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">

      {/* CABECERA */}
      <section className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
          EXPLORAR
        </p>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)] md:text-4xl">
          Estudios y empresas.
        </h1>

        <p className="max-w-2xl text-base leading-relaxed text-[var(--muted)]">
          Descubre los estudios, productoras y empresas
          que forman parte del mundo del doblaje y la voz.
        </p>
      </section>

      {/* BÚSQUEDA */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
        <h2 className="font-semibold text-[var(--foreground)]">
          Encuentra empresas del sector
        </h2>

        <p className="mt-2 text-sm text-[var(--muted)]">
          Próximamente podrás buscar por nombre,
          actividad y ubicación.
        </p>

        <div className="mt-5">
          <div className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm text-[var(--muted)]">
            <span aria-hidden="true">⌕</span>
            <span>Buscar estudios y empresas...</span>
          </div>
        </div>
      </section>

      {/* CATEGORÍAS */}
      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold text-[var(--foreground)]">
            Explora el sector
          </h2>

          <p className="mt-1 text-sm text-[var(--muted)]">
            Descubre las organizaciones que dan forma a esta industria.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {businessCategories.map((category) => (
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
          Directorio de empresas
        </h2>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">
          <p className="font-medium text-[var(--foreground)]">
            Los espacios donde nacen las voces.
          </p>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted)]">
            Aquí podrás descubrir estudios y empresas,
            conocer su actividad, consultar su información
            y conectar con profesionales del sector.
          </p>
        </div>
      </section>

    </div>
  );
}
