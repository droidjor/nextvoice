
import PageHeader from "@/components/ui/PageHeader";
import SectionHeader from "@/components/ui/SectionHeader";
import FeatureCard from "@/components/ui/FeatureCard";
import SearchPlaceholder from "@/components/ui/SearchPlaceholder";
import EmptyState from "@/components/ui/EmptyState";

const professionalCategories = [
  {
    title: "Actores y actrices de doblaje",
    description:
      "Intérpretes que dan vida a personajes en películas, series, animación y videojuegos.",
    icon: "◉",
  },
  {
    title: "Locutores y locutoras",
    description:
      "Profesionales de publicidad, narración, audiolibros y comunicación.",
    icon: "◌",
  },
  {
    title: "Dirección de doblaje",
    description:
      "Profesionales que dirigen interpretaciones y proyectos de doblaje.",
    icon: "◎",
  },
  {
    title: "Fans del doblaje",
    description:
      "Personas apasionadas por las voces, los actores y la cultura del doblaje.",
    icon: "♡",
  },
];

export default function ProfesionalesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">
      <PageHeader
        eyebrow="EXPLORAR PROFESIONALES"
        title="Personas que dan voz al mundo."
        description="Descubre profesionales del doblaje y la locución, conoce sus trabajos y conecta con personas que comparten tu pasión por las voces."
      />

      <SearchPlaceholder
        title="Encuentra profesionales"
        description="Estamos preparando un directorio para descubrir personas por nombre, especialidad y ubicación."
        placeholder="Buscar profesionales..."
      />

      <section className="space-y-5">
        <SectionHeader
          title="Explora por especialidad"
          description="Cada perfil tiene una historia y una forma diferente de formar parte del mundo de la voz."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {professionalCategories.map((category) => (
            <FeatureCard
              key={category.title}
              {...category}
              footer="Próximamente"
            />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <SectionHeader
          title="Directorio NextVoice"
          description="Un espacio para descubrir perfiles, trayectorias y trabajos."
        />

        <EmptyState
          icon="◎"
          title="Cada voz tiene una historia."
          description="Aquí podrás consultar perfiles profesionales, escuchar demos y conocer la trayectoria de las personas que forman parte de NextVoice."
          label="Directorio en construcción"
        />
      </section>
    </div>
  );
}
