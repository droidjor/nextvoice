import { SessionGuard } from "@/features/session/SessionControls";
import { UnreadProvider } from "@/features/messages/Unread";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import PlatformShell from "@/components/layout/PlatformShell";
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

  return <UnreadProvider key={user.id} viewer={user.id}>
    <SessionGuard viewer={user.id} />
    <PlatformShell>{children}</PlatformShell>
  </UnreadProvider>;
}
