export type PublisherType =
  | "Estudio"
  | "Productora"
  | "Director"
  | "Empresa";

export type OfferStatus =
  | "Abierta"
  | "Cerrada"
  | "Finalizada";

export interface Offer {
  id: string;
  category: string;
  title: string;
  publisher: string;
  publisherType: PublisherType;
  status: OfferStatus;
  location: string;
  modality: string;
  description: string;
  projectType: string;
  availability: string;
  deadline: string;
  remuneration: string;
  remunerationDetails: string;
  requirements: string[];
}

export const offers: Offer[] = [
  {
    id: "ejemplo-1",
    category: "Doblaje",
    title: "Proyecto de doblaje audiovisual",
    publisher: "Estudio de ejemplo",
    publisherType: "Estudio",
    status: "Abierta",
    location: "Madrid",
    modality: "Presencial",
    description:
      "Buscamos profesionales para participar en un nuevo proyecto de doblaje audiovisual. Si tienes experiencia interpretativa y disponibilidad, nos gustaría conocer tu trabajo.",
    projectType: "Doblaje audiovisual",
    availability: "Por concretar",
    deadline: "Por determinar",
    remuneration: "Trabajo remunerado",
    remunerationDetails:
      "Condiciones económicas pendientes de concretar en este ejemplo.",
    requirements: [
      "Experiencia en interpretación de voz.",
      "Disponibilidad para las fechas del proyecto.",
      "Portfolio o demo de voz.",
    ],
  },
  {
    id: "ejemplo-2",
    category: "Locución",
    title: "Proyecto de locución comercial",
    publisher: "Productora de ejemplo",
    publisherType: "Productora",
    status: "Abierta",
    location: "Barcelona",
    modality: "A distancia",
    description:
      "Oportunidad profesional de locución para un proyecto de comunicación comercial.",
    projectType: "Locución publicitaria",
    availability: "Por concretar",
    deadline: "Por determinar",
    remuneration: "Trabajo remunerado",
    remunerationDetails:
      "Condiciones económicas pendientes de concretar en este ejemplo.",
    requirements: [
      "Experiencia en locución comercial.",
      "Disponibilidad para el proyecto.",
      "Demo de voz actualizada.",
    ],
  },
];

export function getOfferById(
  id: string
): Offer | undefined {
  return offers.find((offer) => offer.id === id);
}
