import { fields } from "@/features/highlights/credits";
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

import { SignOutButton } from "@/features/session/SessionControls";

function OwnerActions() {
  return <>
    <Link href="/perfil/editar" prefetch={false} className="nv-action"><Icon name="edit" />Editar perfil</Link>
    <SignOutButton />
  </>;
}

export default async function ProfileScreen({username}:{username?:string}) {
  const mine = username === undefined;
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login");
  if (username !== undefined && !profilePath(username)) notFound();

  // La vista de directorio aplica también al titular los filtros de visibilidad.
  const directory = supabase.from("nv_professional_directory").select(directoryColumns);
  const { data, error } = await (username === undefined
    ? directory.eq("id", user.id)
    : directory.eq("username", username)).maybeSingle();

  if (!error && !data && !mine) notFound();
  if (!data || error) {
    if (!mine) return <section className="nv-sheet">
      <h1>No se pudo cargar el perfil</h1>
      <Link className="nv-more" href="/comunidad/usuarios">Volver a Usuarios</Link>
    </section>;
    if (error) return <section className="nv-sheet">
      <h1>No se pudo consultar el directorio</h1>
      <div className="nv-actions"><OwnerActions /></div>
    </section>;

    const own = await supabase.from("profiles").select("username,full_name,avatar_url,bio,user_type,profile_visibility")
      .eq("id",user.id).maybeSingle();
    const account = own.data;
    const avatar = account?.avatar_url?.trim();
    const fan = account?.user_type === "fan";
    const hidden = fan || account?.profile_visibility === "private";
    return <article className="nv-visit">
      <header className="nv-cover nv-profile">
        {avatar && /^https?:\/\//i.test(avatar) && <Image className="nv-portrait" src={avatar} alt=""
          width={760} height={520} referrerPolicy="no-referrer" unoptimized />}
        <div className="nv-copy">
          <span className="nv-username">{account?.username ? "@"+account.username : "Mi perfil"}</span>
          <h1>{account?.full_name?.trim() || account?.username || "Mi perfil"}</h1>
          <p>{!account ? "No se pudo cargar tu cuenta." : hidden
            ? (fan ? "Aficionado · Perfil privado" : "Profesional · Perfil privado")
            : "Ficha no disponible en el directorio"}</p>
          <div className="nv-actions"><OwnerActions /></div>
        </div>
      </header>
      {account && <section className="nv-sheet mt-5">
        <h2>{hidden ? "Solo tú ves esta ficha" : "Revisa la visibilidad de tu perfil"}</h2>
        <p>{account.bio?.trim() || "Aún no has añadido una presentación."}</p>
      </section>}
    </article>;
  }
  const person = data as Professional;
  const owner = person.id === user.id;
  const path = profilePath(person.username);
  const published = await supabase.from("voice_demos").select("id,title,duration_ms,category")
    .eq("profile_id", person.id).eq("status", "published").order("display_order").order("slot");
  const videos = await supabase.from("nv_visible_videos").select("id,title,width,height,duration_ms")
    .eq("profile_id",person.id).order("title").order("id");
  const works = await supabase.from("nv_visible_highlights").select(fields)
    .eq("profile_id",person.id).order("slot");
  const primary = published.data?.[0];
  const name = person.full_name?.trim() || person.username || "Profesional";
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

  const content = (
    <Visit>
      {!mine && <Link href="/comunidad/usuarios" className="nv-back"><Icon name="arrow" /> Usuarios</Link>}
      <header className="nv-cover nv-profile">
        <ExperienceBadge level={person.experience} />
        {portrait && /^https?:\/\//i.test(portrait) && (
          <Image className="nv-portrait" src={portrait} width={760} height={520}
            alt="" referrerPolicy="no-referrer" unoptimized />
        )}
        <div className="nv-copy">
          <span className="nv-username">{person.username ? "@"+person.username : "Mi perfil"}</span>
          <h1>{name}</h1>
          <p>{person.categories.map(categoryLabel).join(" · ") || "Profesional"}</p>
          <div className="nv-facts">
            {person.location && <span><Icon name="pin" />{person.location}</span>}
            {person.availability && <span><Icon name="calendar" />{person.availability}</span>}
          </div>
          {primary && <PublishedPlayer key={primary.id} demo={primary} primary />}
          <div className="nv-actions">
            {!owner && <ContactButton viewer={user.id} target={person.id} name={name} />}
            {owner && <OwnerActions />}
            {!owner && (
              <Bookmarks professional key={person.id} viewer={user.id} ids={[person.id]}>
                <BookmarkButton professional id={person.id} title={name} />
              </Bookmarks>
            )}
            {path && <CopyProfile key={path} path={path} />}
          </div>
        </div>
      </header>
      <ProfileTabs key={person.id} owner={false}
        works={works.data ?? []} workError={Boolean(works.error)}
        videos={videos.data ?? []} videoError={Boolean(videos.error)}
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
  );
  return owner ? content : <Bookmarks key={user.id + person.id} viewer={user.id}
    ids={(published.data ?? []).map(row => row.id)}>{content}</Bookmarks>;
}
