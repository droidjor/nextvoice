import type { ReactNode } from "react";
import MainNavigation from "@/components/navigation/MainNavigation";
import Brand from "@/components/ui/Brand";

export default function PlatformShell({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="nv-top">
        <div className="nv-wrap">
          <Brand href="/comunidad" />
          <MainNavigation />
        </div>
      </header>
      <main className="nv-wrap nv-main">{children}</main>
    </>
  );
}
