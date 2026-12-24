"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  navigationItems,
  isNavigationItemActive,
} from "./navigation.config";

export default function MobileNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border)] bg-[var(--surface)] px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] md:hidden"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {navigationItems.map((item) => {
          const active = isNavigationItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg px-1 py-2 text-xs font-medium transition-colors ${
                active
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
