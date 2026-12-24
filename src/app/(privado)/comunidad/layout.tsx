import type { ReactNode } from "react";
import CommunityNavigation from "@/components/navigation/CommunityNavigation";

export default function CommunityLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <CommunityNavigation />
      {children}
    </div>
  );
}
