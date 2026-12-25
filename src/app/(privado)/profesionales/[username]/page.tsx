import ContactButton from "@/features/messages/ContactButton";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Icon from "@/components/ui/Icon";
import { ExperienceBadge } from "@/features/profiles/CareerFields";
import { categoryLabel } from "@/features/profiles/categories";
import { directoryColumns, profilePath, type Professional } from "@/features/profiles/directory";
import { Bookmarks, BookmarkButton } from "@/features/audio/Bookmarks";
import PublishedPlayer from "@/features/audio/PublishedPlayer";
import ProfileTabs, { Visit } from "./ProfileTabs";
import CopyProfile from "./CopyProfile";

export const metadata = { title: "Perfil profesional · NextVoice", robots: { index: false } };

export default async function ProfessionalPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login");
  if (!profilePath(username)) notFound();

  const { data, error } = await supabase.from("nv_professional_directory")
    .select(directoryColumns).eq("username", username).maybeSingle();
  if (error) {
    return (
      <section className="nv-sheet">
        <h1>No se pudo cargar el perfil</h1>
        <p>Vuelve a intentarlo en unos instantes.</p>
        <Link className="nv-more" href="/comunidad/usuarios">Volver a Usuarios</Link>
      </section>
    );
  }
  if (!data) notFound();
  const person = data as Professional;
  const published = await supabase.from("voice_demos").select("id,title,duration_ms,category")
    .eq("profile_id", person.id).eq("status", "published").order("display_order").order("slot");
  const primary = published.data?.[0];
  const name = person.full_name?.trim() || username;
  const details = [
    ["Idiomas", person.languages],
    ["Tono de voz", person.voice_tones.join(" · ")],
    ["Edad interpretativa", person.voice_ages.join(" · ")],
    ["Acentos", person.accents],
    ["Idiomas de origen", person.source_languages],
    ["Idiomas de destino", person.target_languages],
    ["Sonido", person.sound_skills.join(" · ")],
  ].filter(([, value]) => value?.trim());
  const portrait = person.avatar_url?.trim();

  return (
    <Bookmarks key={user.id + person.id} viewer={user.id} ids={(published.data ?? []).map(row => row.id)}>
    <Visit>
      <Link href="/comunidad/usuarios" className="nv-back"><Icon name="arrow" /> Usuarios</Link>
      <header className="nv-cover nv-profile">
        <ExperienceBadge level={person.experience} />
        {portrait && /^https?:\/\//i.test(portrait) && (
          <Image className="nv-portrait" src={portrait} width={760} height={520}
            alt="" referrerPolicy="no-referrer" unoptimized />
        )}
        <div className="nv-copy">
          <span className="nv-username">@{username}</span>
          <h1>{name}</h1>
          <p>{person.categories.map(categoryLabel).join(" · ") || "Profesional"}</p>
          <div className="nv-facts">
            {person.location && <span><Icon name="pin" />{person.location}</span>}
            {person.availability && <span><Icon name="calendar" />{person.availability}</span>}
          </div>
          {primary && <PublishedPlayer key={primary.id} demo={primary} primary />}
          <div className="nv-actions">
            {person.id !== user.id && <ContactButton viewer={user.id} target={person.id} name={name} />}
            {person.id === user.id && <Link href="/perfil" className="nv-action"><Icon name="edit" />Editar perfil</Link>}
            {person.id !== user.id && (
              <Bookmarks professional key={person.id} viewer={user.id} ids={[person.id]}>
                <BookmarkButton professional id={person.id} title={name} />
              </Bookmarks>
            )}
            <CopyProfile key={username} />
          </div>
        </div>
      </header>
      <ProfileTabs key={person.id} owner={person.id === user.id}
        demos={published.data ?? []} demoError={Boolean(published.error)}
        intro={person.bio?.trim() || ""}
        tags={[...person.voice_tones, ...person.voice_ages, ...person.sound_skills, person.languages]
          .filter((tag): tag is string => Boolean(tag?.trim()))}>
        <div className="nv-visit-grid">
          <section className="nv-sheet">
            <h2><Icon name="person" />Presentación</h2>
            <p>{person.bio?.trim() || "Este perfil aún no tiene presentación."}</p>
          </section>
          {details.length > 0 && (
            <section className="nv-sheet">
              <h2><Icon name="sound" />Ficha profesional</h2>
              <dl>{details.map(([label, value]) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}</dl>
            </section>
          )}
        </div>
      </ProfileTabs>
    </Visit>
    </Bookmarks>
  );
}
