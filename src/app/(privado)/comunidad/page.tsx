import PageHeader from "@/components/ui/PageHeader";
import SectionHeader from "@/components/ui/SectionHeader";
import FeatureCard from "@/components/ui/FeatureCard";
import EmptyState from "@/components/ui/EmptyState";

const communityActivities = [
  {
    title: "Eventos",
    description:
      "Busca voces para un fandub o convoca una sesión de grabación.",
    icon: "▦",
    label: "Próximamente",
  },
  {
    title: "Retos creativos",
    description:
      "Quizzes y retos de interpretación propuestos por NextVoice.",
    icon: "✦",
    label: "Próximamente",
  },
  {
    title: "Actividades",
    description:
      "Fandubs y desafíos creados por la comunidad.",
    icon: "◎",
    label: "Próximamente",
  },
  {
    title: "Encuentros",
    description:
      "Quedadas en salones del manga, festivales y convenciones.",
    icon: "♡",
    label: "Próximamente",
  },
];

export default function ComunidadPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-10">
      <PageHeader
        title="Tablón"
        description="Encuentra compañeros de doblaje, participa en un reto o queda con la comunidad."
      />
      <section className="space-y-5">
        <SectionHeader title="Formas de participar" />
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

      <EmptyState
        title="Aún no hay publicaciones"
        description="Estamos preparando la publicación de propuestas y la inscripción en actividades."
      />
    </div>
  );
}
