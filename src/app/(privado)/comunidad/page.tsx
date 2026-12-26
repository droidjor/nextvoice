import { createClient } from "@/lib/supabase/server";
import { serverClient } from "@/lib/supabase/audioServer";
import Wall from "@/features/community/Wall";
import ReviewPanel from "@/features/community/ReviewPanel";
import Rehearsal from "@/features/community/Rehearsal";
import Link from "next/link";
import Icon from "@/components/ui/Icon";

const activities = [
  ["calendar", "Eventos", "Convocatorias para fandubs y sesiones de grabación."],
  ["cup", "Próximos retos", "Nuevas escenas para practicar interpretación."],
  ["sound", "Actividades", "Proyectos y desafíos propuestos por la comunidad."],
  ["pin", "Encuentros", "Quedadas en salones del manga y festivales."],
] as const;

export default async function ComunidadPage() {
  const db=await createClient();
  const {data:{user}}=await db.auth.getUser();
  const admin=serverClient();
  const moderator=user && admin ? await admin.from("challenge_moderators").select("profile_id")
    .eq("profile_id",user.id).maybeSingle() : null;
  return (
    <div className="nv-board">
      <h1 className="sr-only">Tablón de la comunidad</h1>
      {user && moderator?.data?.profile_id===user.id && <ReviewPanel key={"review-"+user.id} viewer={user.id}/>}
      <Rehearsal key={user?.id} viewer={user?.id} />
      {user && <Wall key={"wall-"+user.id} viewer={user.id}/>}
      <div className="nv-section-title">
        <h2>En el tablón</h2>
        <span>En preparación</span>
      </div>
      <div className="nv-activities">
        {activities.map(([icon, title, description]) => (
          <article key={title}>
            <Icon name={icon} />
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </div>
      <Link href="/comunidad/usuarios" className="nv-more">Descubrir profesionales <Icon name="arrow" /></Link>
    </div>
  );
}
