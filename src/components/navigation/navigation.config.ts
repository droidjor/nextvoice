export const navigationItems = [
  {
    label: "Comunidad",
    href: "/comunidad",
    icon: "◎",
  },
  {
    label: "Archivo",
    href: "/archivo",
    icon: "⌕",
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
