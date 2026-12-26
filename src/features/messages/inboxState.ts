export type Stage = "incoming" | "active" | "outgoing";
export type Item = { id: string; alias: string; last: string; at: string; state: Stage };
export type Line = { id: string; mine: boolean; unread?: boolean; text: string; at: string };
export const stages = { incoming: "Recibida", active: "Conversación", outgoing: "Enviada" };

export function sections(items: Item[]) {
  return [
    { title: "Solicitudes recibidas", rows: items.filter(row => row.state === "incoming") },
    { title: "Conversaciones", rows: items.filter(row => row.state === "active") },
    { title: "Solicitudes enviadas", rows: items.filter(row => row.state === "outgoing") },
  ].filter(group => group.rows.length);
}

export function canAct(state: Stage, action: string) {
  if (action === "reply") return state === "active";
  if (action === "accept" || action === "decline") return state === "incoming";
  return action === "block" && Object.hasOwn(stages, state);
}
