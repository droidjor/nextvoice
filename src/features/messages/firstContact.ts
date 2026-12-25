export function draftInfo(mode: string, raw: string) {
  const limit = mode === "request" ? 500 : mode === "direct" ? 2000 : 0;
  const body = raw.trim();
  const length = Array.from(body).length;
  return { body, limit, length, valid: length > 0 && length <= limit };
}

export function previewOf(data: unknown) {
  if (!data || typeof data !== "object" || !("mode" in data)) return null;
  const { mode } = data;
  if (mode !== "request" && mode !== "direct") return null;
  if (!("alias" in data) || typeof data.alias !== "string" || !data.alias.trim()) return null;
  return { mode, alias: data.alias } as const;
}

export const notices = new Map([
  ["pending", "Tu solicitud está pendiente de respuesta."],
  ["existing", "Ya tienes una conversación con este profesional."],
  ["incoming", "Ya tienes una solicitud de este profesional."],
  ["disabled", "Activa los mensajes en la privacidad de tu perfil para contactar."],
  ["unavailable", "Ahora mismo no puedes contactar con este perfil."],
  ["changed", "Han cambiado las condiciones de envío. Cierra y vuelve a abrir Contactar."],
  ["limited", "Has alcanzado el límite de envíos. Prueba más tarde."],
  ["invalid", "Revisa el texto y su longitud."],
  ["sent_request", "Solicitud enviada. Podrás continuar cuando la acepten."],
  ["sent_direct", "Mensaje enviado."],
]);
