export function validDemoId(id: string | null): id is string {
  return !!id && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id);
}

export function changeBookmark(ids: ReadonlySet<string>, id: string, saved: boolean) {
  const next = new Set(ids);
  if (saved) next.add(id);
  else next.delete(id);
  return next;
}

export function bookmarkNotice(status: number) {
  if (status === 401 || status === 403) return "La sesión ha cambiado. Recarga la página.";
  if (status === 409) return "Esta demo ya no está disponible. Recarga la página.";
  return "No se pudo confirmar el cambio. Recarga para comprobarlo.";
}
