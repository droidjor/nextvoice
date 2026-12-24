"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  navigationItems,
  isNavigationItemActive,
} from "./navigation.config";

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] px-5 py-8">

      <div className="mb-12 px-3">
        <Link
          href="/comunidad"
          className="text-2xl font-bold tracking-tight text-[var(--foreground)]"
        >
          NEXT<span className="text-[var(--secondary)]">VOICE</span>
        </Link>

        <p className="mt-2 text-xs text-[var(--muted)]">
          El mundo de la voz, conectado.
        </p>
      </div>

      <nav aria-label="Navegación principal" className="flex flex-col gap-2">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
          NAVEGACIÓN
        </p>

        {navigationItems.map((item) => {
          const active = isNavigationItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-[var(--secondary)] text-white shadow-sm"
                  : "text-[var(--foreground)] hover:bg-[var(--background)] hover:text-[var(--secondary)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-[var(--border)] px-3 pt-6">
        <p className="text-xs text-[var(--muted)]">NEXTVOICE</p>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Conectando el mundo de la voz.
        </p>
      </div>
    </aside>
  );
}
