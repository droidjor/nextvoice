export const navigationItems = [
  {
    label: "Explorar",
    href: "/explorar",
    icon: "⌕",
  },
  {
    label: "Ofertas",
    href: "/ofertas",
    icon: "▤",
  },
  {
    label: "Mi perfil",
    href: "/perfil",
    icon: "○",
  },
] as const;

export function isNavigationItemActive(
  pathname: string,
  href: string
) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
