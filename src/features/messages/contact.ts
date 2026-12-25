export const preferences = [
  { id: "standard", label: "Profesionales directos y aficionados con solicitud" },
  { id: "request", label: "Pedir solicitud a todos" },
  { id: "professionals", label: "Solo profesionales" },
] as const;

export type ContactPreference = typeof preferences[number]["id"];

// Vista previa del primer contacto. El servidor deberá comprobar cada envío.
export function previewContact(enabled: boolean, visible: boolean, mode: ContactPreference,
                               sender: "professional" | "fan") {
  if (!enabled || !visible) return "Cerrado";
  if (mode === "request") return "Solicitud";
  if (mode === "standard") return sender === "professional" ? "Directo" : "Solicitud";
  if (mode === "professionals" && sender === "professional") return "Directo";
  return "Cerrado";
}
