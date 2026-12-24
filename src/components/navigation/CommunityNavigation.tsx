"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = [
  ["Tablón", "/comunidad"],
  ["Usuarios", "/comunidad/usuarios"],
  ["Organizaciones", "/comunidad/organizaciones"],
] as const;

const directories = [
  [
    ["Profesionales", "/comunidad/usuarios"],
    ["Aficionados", "/comunidad/usuarios/aficionados"],
  ],
  [
    ["Estudios", "/comunidad/organizaciones"],
    ["Escuelas", "/comunidad/organizaciones/escuelas"],
    ["Sindicatos", "/comunidad/organizaciones/sindicatos"],
  ],
] as const;

export default function CommunityNavigation() {
  const pathname = usePathname();
  const directory = directories.find((items) =>
    items.some(([, href]) => pathname === href)
  );

  return (
    <div className="space-y-3">
      <nav aria-label="Comunidad" className="flex flex-wrap justify-between gap-x-1 border-b border-[var(--border)] sm:justify-start sm:gap-x-6">
        {sections.map(([label, href]) => {
          const active = pathname === href ||
            (href !== "/comunidad" && pathname.startsWith(href + "/"));
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "location" : undefined}
              className={`inline-flex min-h-11 items-center border-b-2 text-sm font-semibold sm:text-base ${
                active ? "border-[var(--secondary)] text-[var(--secondary)]" : "border-transparent"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {directory && (
        <nav aria-label="Tipo de directorio" className="flex flex-wrap gap-1">
          {directory.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-3 text-sm ${
                pathname === href ? "bg-[var(--secondary)] text-white" : "bg-[var(--surface)]"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
