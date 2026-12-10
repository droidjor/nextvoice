
import type { ReactNode } from "react";
import Sidebar from "@/components/navigation/Sidebar";

export default function PlataformaLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">

      {/* MENÚ LATERAL */}
      <Sidebar />

      {/* CONTENIDO PRINCIPAL */}
      <main className="min-w-0 flex-1 p-8 md:p-10">
        {children}
      </main>

    </div>
  );
}
