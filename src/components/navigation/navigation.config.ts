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
    label: "Mi perfil",
    href: "/perfil",
    icon: "person",
  },
] as const;

export function isNavigationItemActive(
  pathname: string,
  href: string
) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
