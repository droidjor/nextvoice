
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import Sidebar from "@/components/navigation/Sidebar";
import MobileNavigation from "@/components/navigation/MobileNavigation";
import { createClient } from "@/lib/supabase/server";

export default async function PlataformaLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-[var(--background)]">

      <div className="hidden md:block">
        <Sidebar />
      </div>

      <main className="min-w-0 flex-1 p-5 pb-24 md:p-8 lg:p-10">
        {children}
      </main>

      <MobileNavigation />

    </div>
  );
}
