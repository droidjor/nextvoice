
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
  {
    label: "Inicio",
    href: "/inicio",
    icon: "⌂",
  },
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
    label: "Perfil",
    href: "/perfil",
    icon: "○",
  },
];

export default function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border)] bg-[var(--surface)] px-2 py-2 md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {navigationItems.map((item) => {
          const isActive =
            pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "text-[var(--secondary)]"
                  : "text-[var(--muted)]"
              }`}
            >
              <span aria-hidden="true" className="text-xl leading-none">
                {item.icon}
              </span>

              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
