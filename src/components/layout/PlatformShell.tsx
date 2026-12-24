import type { ReactNode } from "react";
import Sidebar from "@/components/navigation/Sidebar";
import MobileNavigation from "@/components/navigation/MobileNavigation";

export default function PlatformShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-[var(--background)]">

      <div className="hidden md:block">
        <Sidebar />
      </div>

      <main className="min-w-0 flex-1 p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:p-8 lg:p-10">
        {children}
      </main>

      <MobileNavigation />

    </div>
  );
}
