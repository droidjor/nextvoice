import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Inbox from "@/features/messages/Inbox";

export const metadata = { title: "Mensajes · NextVoice", robots: { index: false } };

export default async function MessagesPage() {
  const db = await createClient();
  const { data: { user }, error } = await db.auth.getUser();
  if (error || !user) redirect("/login");
  const { data, error: failed } = await db.rpc("nv_inbox", {
    p_viewer: user.id, p_action: "list", p_thread: null, p_body: "",
  });
  return <Inbox key={user.id} viewer={user.id}
    initial={!failed && Array.isArray(data?.items) ? data.items : null} />;
}
