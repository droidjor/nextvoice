
import type { ReactNode } from "react";
import Sidebar from "@/components/navigation/Sidebar";
import MobileNavigation from "@/components/navigation/MobileNavigation";

export default function PlataformaLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">

      {/* MENÚ LATERAL PARA ESCRITORIO */}
      <div className="hidden md:block">
        <Sidebar />
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <main className="min-w-0 flex-1 p-5 pb-24 md:p-8 lg:p-10">
        {children}
      </main>

      {/* NAVEGACIÓN INFERIOR PARA MÓVIL */}
      <MobileNavigation />

    </div>
  );
}
