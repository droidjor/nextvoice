export type ControlEntry = { id: string; alias: string; kind: "blocked" | "declined" };

export function parseControls(data: unknown): ControlEntry[] | null {
  if (!data || typeof data !== "object" || !("status" in data) || data.status !== "ok"
    || !("items" in data) || !Array.isArray(data.items)) return null;
  const rows: ControlEntry[] = [];
  const ids = new Set<string>();
  for (const row of data.items) {
    if (!row || typeof row.id !== "string" || ids.has(row.id)
      || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(row.id)
      || typeof row.alias !== "string" || !row.alias.trim()
      || (row.kind !== "blocked" && row.kind !== "declined")) return null;
    ids.add(row.id);
    rows.push({ id:row.id, alias:row.alias, kind:row.kind });
  }
  return rows;
}

export const choices = {
  blocked: {
    title: "Contactos bloqueados", action: "unblock", button: "Desbloquear",
    detail: "Si no hay otro bloqueo, el hilo volverá a la bandeja con su historial. Se mantienen las preferencias de contacto.",
    done: "Has quitado tu bloqueo.",
  },
  declined: {
    title: "Solicitudes rechazadas", action: "restore", button: "Recuperar",
    detail: "La solicitud volverá a estar pendiente para ambos. Podrás revisarla antes de decidir si la aceptas.",
    done: "Solicitud recuperada. Sigue pendiente de aceptación.",
  },
} as const;
