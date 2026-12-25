export const navigationItems = [
  {
    label: "Comunidad",
    href: "/comunidad",
    icon: "people",
  },
  {
    label: "Archivo",
    href: "/archivo",
    icon: "search",
  },
  {
    label: "Mensajes", href: "/mensajes", icon: "mail",
  },
  {
    label: "Mi perfil",
    href: "/perfil",
    icon: "person",
  },
] as const;

export function isNavigationItemActive(
  pathname: string,
  href: string
) {
  if (href === "/comunidad" && pathname.startsWith("/profesionales/")) return true;
  return pathname === href || pathname.startsWith(`${href}/`);
}
