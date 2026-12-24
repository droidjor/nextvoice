
import PageHeader from "@/components/ui/PageHeader";
import SectionHeader from "@/components/ui/SectionHeader";
import FeatureCard from "@/components/ui/FeatureCard";
import EmptyState from "@/components/ui/EmptyState";

const communityFeatures = [
  {
    title: "Experiencias",
    description:
      "Comparte historias, vivencias y experiencias del mundo de la voz.",
    icon: "✎",
  },
  {
    title: "Audio y vídeo",
    description:
      "Muestra tus trabajos y comparte contenido multimedia.",
    icon: "♫",
  },
  {
    title: "Conversaciones",
    description:
      "Intercambia ideas y conecta con otras personas del sector.",
    icon: "♡",
  },
];

const communityActivities = [
  {
    title: "Eventos",
    description:
      "Encuentros, jornadas y actividades relacionadas con el mundo de la voz.",
    icon: "▦",
    label: "Próximamente",
  },
  {
    title: "Retos creativos",
    description:
      "Propuestas para poner a prueba nuestra creatividad.",
    icon: "✦",
    label: "Próximamente",
  },
  {
    title: "Actividades",
    description:
      "Iniciativas para participar y compartir experiencias.",
    icon: "◎",
    label: "Futuro",
  },
  {
    title: "Encuentros",
    description:
      "Oportunidades para conocernos y conectar con otras personas del sector.",
    icon: "♡",
    label: "Futuro",
  },
];

export default function ComunidadPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-10">
      <PageHeader
        eyebrow="COMUNIDAD NEXTVOICE"
        title="Un mundo de voces. Una misma pasión."
        description="Un espacio para compartir, descubrir y conectar con personas que viven y sienten el mundo de la voz."
      />

      {/* PUBLICACIONES */}
      <section className="space-y-4">
        <SectionHeader
          title="Muro de la comunidad"
          description="Experiencias, proyectos e historias de nuestro mundo."
        />

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 md:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--background)] text-xl text-[var(--secondary)]">
              ◎
            </div>

            <div>
              <h3 className="font-semibold text-[var(--foreground)]">
                ¿Qué quieres compartir?
              </h3>
              <p className="text-sm text-[var(--muted)]">
                Este espacio también es tuyo.
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
            <p className="text-sm text-[var(--muted)]">
              Comparte una experiencia, un proyecto o algo interesante con la comunidad...
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-4 text-xs text-[var(--muted)]">
              <span>▧ Fotografía</span>
              <span>▷ Vídeo</span>
              <span>♫ Audio</span>
            </div>

            <span className="rounded-lg bg-[var(--background)] px-4 py-2 text-xs font-medium text-[var(--muted)]">
              Publicación próximamente
            </span>
          </div>
        </div>

        <EmptyState
          icon="♡"
          title="Aquí empieza nuestra historia."
          description="Estamos preparando este espacio para compartir experiencias, descubrir publicaciones y conversar con otras personas del mundo de la voz."
          label="Comunidad en construcción"
        />
      </section>

      {/* PARTICIPACIÓN */}
      <section className="space-y-5">
        <SectionHeader
          title="Un espacio para todos"
          description="Diferentes formas de compartir y participar en NextVoice."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {communityFeatures.map((feature) => (
            <FeatureCard
              key={feature.title}
              {...feature}
              footer=""
            />
          ))}
        </div>
      </section>

      {/* ACTIVIDADES */}
      <section className="space-y-5">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-[var(--secondary)]">
            MÁS ALLÁ DEL MURO
          </p>

          <SectionHeader
            title="La comunidad también se mueve."
            description="Queremos que NextVoice sea un lugar para compartir, participar, aprender y encontrarnos."
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {communityActivities.map((activity) => (
            <FeatureCard
              key={activity.title}
              {...activity}
              footer=""
            />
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
