
import PageHeader from "@/components/ui/PageHeader";
import SectionHeader from "@/components/ui/SectionHeader";
import FeatureCard from "@/components/ui/FeatureCard";
import SearchPlaceholder from "@/components/ui/SearchPlaceholder";
import EmptyState from "@/components/ui/EmptyState";

const businessCategories = [
  {
    title: "Estudios de doblaje",
    description:
      "Descubre espacios especializados en doblaje y producción de voces.",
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
      "Encuentra organizaciones relacionadas con el doblaje, la locución y la industria de la voz.",
    icon: "◇",
  },
];

export default function EstudiosPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-10">
      <PageHeader
        eyebrow="EXPLORAR EL SECTOR"
        title="Estudios y empresas."
        description="Descubre los espacios, productoras y organizaciones que forman parte del mundo del doblaje y la voz."
      />

      <SearchPlaceholder
        title="Encuentra empresas del sector"
        description="Estamos preparando un directorio para buscar organizaciones por nombre, actividad y ubicación."
        placeholder="Buscar estudios y empresas..."
      />

      <section className="space-y-5">
        <SectionHeader
          title="Explora el sector"
          description="Conoce las diferentes organizaciones que dan forma a esta industria."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {businessCategories.map((category) => (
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
          title="Directorio de empresas"
          description="Los espacios donde nacen las voces."
        />

        <EmptyState
          icon="▣"
          title="El sector también tiene su espacio."
          description="Aquí podrás descubrir estudios y empresas, conocer su actividad, consultar sus perfiles y conectar con profesionales."
          label="Directorio en construcción"
        />
      </section>
    </div>
  );
}
