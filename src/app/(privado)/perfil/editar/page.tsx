"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

import { preferences, previewContact, type ContactPreference } from "@/features/messages/contact";
import ProfileTabs from "../../profesionales/[username]/ProfileTabs";
import Rehearsal from "@/features/community/Rehearsal";
import PrivateDemo from "@/features/audio/PrivateDemo";
import { SignOutButton } from "@/features/session/SessionControls";
import Editor from "@/features/highlights/Editor";
import VideoPreview from "@/features/video/VideoPreview";
import Picture from "@/features/identity/Picture";
import PictureEditor from "@/features/identity/PictureEditor";
import Icon from "@/components/ui/Icon";
import { professionalCategories as availableCategories, categoryLabel, type Category } from "@/features/profiles/categories";

import { CareerEditor, ExperienceBadge } from "@/features/profiles/CareerFields";
import { careerValues, experience, type Career } from "@/features/profiles/career";

type Profile = Career & {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  user_type: "professional" | "fan";
  bio: string | null;
  location: string | null;
  profile_visibility: "public" | "private";
  show_location: boolean;
  allow_messages: boolean;
  contact_preference: ContactPreference;
};

export default function EditProfilePage() {
  const [pictureVersion,refreshPictures] = useState(0);
  const [savedPublic, setSavedPublic] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [originalCategories, setOriginalCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const exitDialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [dirty, setDirty] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadProfile() {
      try {
        const supabase = createClient();

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          throw new Error("No se ha podido identificar al usuario.");
        }

        const [profileResult, categoriesResult] = await Promise.all([
          supabase
            .from("profiles")
            .select("id, username, full_name, avatar_url, user_type, bio, location, profile_visibility, show_location, allow_messages, contact_preference, start_year, availability, languages, voice_sex, voice_tones, voice_ages, accents, source_languages, target_languages, sound_skills")
            .eq("id", user.id)
            .single(),

          supabase
            .from("profile_categories")
            .select("category")
            .eq("profile_id", user.id),
        ]);

        if (profileResult.error) throw profileResult.error;
        if (categoriesResult.error) throw categoriesResult.error;

        const loadedProfile = profileResult.data as Profile;

        const loadedCategories = (
          categoriesResult.data ?? []
        )
          .map((item) => item.category as Category)
          .filter((category) =>
            availableCategories.some((item) => item.id === category)
          );

        setSavedPublic(loadedProfile.profile_visibility === "public");
        setProfile(loadedProfile);
        setCategories(loadedCategories);
        setOriginalCategories(loadedCategories);

      } catch (error) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "No se pudo cargar el perfil."
        );
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const year = new Date().getUTCFullYear();

  function updateField<K extends keyof Profile>(
    field: K,
    value: Profile[K]
  ) {
    setProfile((current) =>
      current ? { ...current, [field]: value } : current
    );
  }

  function toggleCategory(category: Category) {
    setDirty(true);
    setCategories((current) =>
      current.includes(category)
        ? current.filter((item) => item !== category)
        : [...current, category]
    );
  }

  function returnToProfile() {
    if (saving) return;
    if (dirty) exitDialog.current?.showModal();
    else window.location.replace("/perfil");
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!profile || saving) return;

    setSaving(true);

    setErrorMessage("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Tu sesión no es válida.");
      }
      if (profile.id !== user.id) {
        throw new Error("La sesión ha cambiado. Recarga el perfil antes de guardar.");
      }

      if (
        profile.username?.trim() &&
        !/^[a-zA-Z0-9_]{3,40}$/.test(profile.username.trim())
      ) {
        throw new Error(
          "El nombre de usuario debe tener entre 3 y 40 caracteres y solo puede contener letras, números y guiones bajos."
        );
      }

      if (profile.user_type === "professional" && categories.length === 0) {
        throw new Error(
          "Selecciona al menos una especialidad profesional."
        );
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          ...(profile.user_type === "professional" ? careerValues(profile, categories) : {}),
          username: profile.username?.trim() || null,
          full_name: profile.full_name?.trim() || null,
          bio: profile.bio?.trim() || null,
          location: profile.location?.trim() || null,
          avatar_url: profile.avatar_url?.trim() || null,
          profile_visibility: profile.user_type === "fan" ? "private" : profile.profile_visibility,
          show_location: profile.show_location,
          allow_messages: profile.allow_messages,
          contact_preference: profile.contact_preference,
        })
        .eq("id", user.id)
        .select("id")
        .single();

      if (profileError) throw profileError;
      setSavedPublic(profile.profile_visibility === "public");

      const categoriesToDelete = originalCategories.filter(
        (category) => !categories.includes(category)
      );

      const categoriesToAdd = categories.filter(
        (category) => !originalCategories.includes(category)
      );

      // Conservar las categorías previas si falla el alta de una nueva.
      if (categoriesToAdd.length > 0) {
        const { error } = await supabase
          .from("profile_categories")
          .insert(
            categoriesToAdd.map((category) => ({
              profile_id: user.id,
              category,
            }))
          );

        if (error) {
          throw new Error("Se guardaron los datos del perfil, pero no se pudieron añadir las nuevas especialidades. Conservamos las anteriores.");
        }
        setOriginalCategories([...originalCategories, ...categoriesToAdd]);
      }

      if (categoriesToDelete.length > 0) {
        const { error } = await supabase
          .from("profile_categories")
          .delete()
          .eq("profile_id", user.id)
          .in("category", categoriesToDelete);

        if (error) throw error;
      }

      if (profile.user_type === "professional") {
        setProfile({ ...profile, ...careerValues(profile, categories) });
      }
      setOriginalCategories([...categories]);

      window.location.replace("/perfil");

    } catch (error) {
      requestAnimationFrame(() => form.current?.querySelector('[role="alert"]')?.scrollIntoView({block:"center"}));
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "No se pudieron guardar los cambios."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl py-20 text-center text-[var(--muted)]">
        Cargando tu perfil...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto max-w-5xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8">
        <h1 className="text-xl font-bold">
          No se pudo cargar tu perfil
        </h1>

        <p className="mt-3 text-sm text-red-300">
          {errorMessage || "No se ha encontrado tu perfil."}
        </p>
        <div className="nv-actions"><SignOutButton /></div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8">

      <dialog ref={exitDialog} className="nv-contact" aria-labelledby="exit-title" aria-describedby="exit-note">
        <small>MI PERFIL</small>
        <h2 id="exit-title">¿Guardamos tus cambios?</h2>
        <p id="exit-note">Tienes cambios en el formulario. Las demos y el vídeo se guardan por separado.</p>
        <footer>
          <button type="button" className="nv-outline" onClick={() => exitDialog.current?.close()}>
            Seguir editando
          </button>
          <button type="button" className="nv-outline" onClick={() => window.location.replace("/perfil")}>
            Salir sin guardar
          </button>
          <button type="button" className="nv-action" disabled={saving} onClick={() => {
            exitDialog.current?.close();
            form.current?.requestSubmit();
          }}>Guardar y volver</button>
        </footer>
      </dialog>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button id="nv-back-to-profile" type="button" className="nv-back" disabled={saving}
          onClick={returnToProfile}><Icon name="arrow" /> Volver a mi perfil</button>
        <a className="nv-more" href="#identidad">Ir al formulario</a>
      </div>
      <header className="nv-cover nv-profile">
        {profile.user_type === "professional" && (
          <ExperienceBadge level={experience(profile.start_year, year)} />
        )}
        <Picture key={"cover"+pictureVersion} id={profile.id} kind="cover" legacy={profile.avatar_url} />
        <div className="nv-copy">
          <Picture key={"face"+pictureVersion} id={profile.id} large />
          <span className="nv-eyebrow">Editar perfil</span>
          <h1>{profile.full_name?.trim() || profile.username || "Mi perfil"}</h1>
          <p>{profile.user_type === "fan" ? "Aficionado" : categories.map(categoryLabel).join(" · ") || "Profesional"}</p>
          {profile.show_location && profile.location && (
            <span className="nv-location"><Icon name="pin" />{profile.location}</span>
          )}
          <div className="nv-actions">
            <button type="button" className="nv-action" onClick={returnToProfile} disabled={saving}
              aria-label="Mis datos · Volver a mi perfil"><Icon name="person" />Mis datos</button>
            <a className="nv-outline" href="#imagenes">Foto y portada</a>
            {profile.user_type === "professional" && <a className="nv-outline" href="#mi-demo"><Icon name="mic" />Mis demos</a>}
            {profile.user_type === "professional" && <a className="nv-outline" href="#destacados">Destacados</a>}
            {profile.user_type === "professional" && <a className="nv-outline" href="#mi-video">Mis vídeos</a>}
            <a className="nv-outline" href="#privacidad">Privacidad</a>
            <SignOutButton disabled={saving} />
          </div>
        </div>
      </header>

      <PictureEditor key={"pictures"+profile.id} id={profile.id} onSaved={()=>refreshPictures(v=>v+1)} />
      {profile.user_type === "professional" && <Rehearsal key={"studio-"+profile.id}>
        <PrivateDemo visible={savedPublic} profileId={profile.id} />
        <div id="mi-video" className="scroll-mt-24">
          <VideoPreview profileId={profile.id} />
        </div>
      </Rehearsal>}

      {profile.user_type === "professional" && <Editor key={profile.id+"-works"} profileId={profile.id} />}
      {profile.user_type === "professional" && <details className="nv-sheet">
        <summary className="cursor-pointer">Ensayos locales de audio y vídeo</summary>
        <ProfileTabs owner demos={[]} demoError={false} intro={profile.bio?.trim() || ""} tags={[]}>
          <p>{profile.bio?.trim() || "Sin presentación."}</p>
        </ProfileTabs>
      </details>}

      <form ref={form} onSubmit={handleSave} onChange={() => setDirty(true)}>
        <fieldset disabled={saving} className="min-w-0 space-y-6">

        {/* IDENTIDAD */}

        <section id="identidad" className="scroll-mt-24 space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

          <div>
            <h2 className="text-xl font-bold">Tu identidad</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Los datos principales de tu perfil.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Nombre o nombre de la organización
            </label>

            <input
              value={profile.full_name ?? ""}
              onChange={(e) => updateField("full_name", e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="Tu nombre o nombre del estudio"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Nombre de usuario
            </label>

            <input
              value={profile.username ?? ""}
              onChange={(e) => updateField("username", e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="tu_usuario"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Biografía / Presentación
            </label>

            <textarea
              value={profile.bio ?? ""}
              onChange={(e) => updateField("bio", e.target.value)}
              rows={5}
              maxLength={1000}
              className="w-full resize-y rounded-xl border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="Cuéntanos quién eres y qué haces dentro del mundo de la voz..."
            />

            <p className="mt-1 text-right text-xs text-[var(--muted)]">
              {(profile.bio ?? "").length}/1000
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Ubicación
            </label>

            <input
              value={profile.location ?? ""}
              onChange={(e) => updateField("location", e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="Madrid, España"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              URL de imagen anterior (opcional)
            </label>

            <input
              value={profile.avatar_url ?? ""}
              onChange={(e) => updateField("avatar_url", e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-transparent px-4 py-3"
              placeholder="https://..."
            />

            <p className="mt-1 text-xs text-[var(--muted)]">
              Se usa como alternativa cuando no hay imagen personalizada. Para quitarla, vacía este campo y guarda el perfil.
            </p>
          </div>

        </section>

        {/* TIPO DE CUENTA */}

        <section className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

          <h2 className="text-xl font-bold">Tipo de cuenta</h2>

          <p className="mt-2 text-sm text-[var(--muted)]">
            Esta es tu clasificación actual.
          </p>

          <div className="mt-4 inline-flex rounded-full bg-[var(--background)] px-4 py-2 text-sm font-semibold text-[var(--secondary)]">
            {profile.user_type === "professional"
              ? "Profesional"
              : "Aficionado / Fan"}
          </div>

        </section>

        {/* CATEGORÍAS */}

        {profile.user_type === "professional" && (
          <section className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

            <div>
              <h2 className="text-xl font-bold">
                Mis especialidades y perfiles
              </h2>

              <p className="mt-1 text-sm text-[var(--muted)]">
                Puedes seleccionar tantas categorías como necesites.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">

              {availableCategories.map((category) => {
                const selected = categories.includes(category.id);

                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    aria-pressed={selected}
                    className={`rounded-xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-[var(--secondary)] bg-[var(--secondary)]/10"
                        : "border-[var(--border)] hover:border-[var(--secondary)]"
                    }`}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold">
                        {category.label}
                      </span>

                      <span className="text-[var(--secondary)]">
                        {selected ? "✓" : "+"}
                      </span>
                    </span>
                  </button>
                );
              })}

            </div>

            <p className="text-xs text-[var(--muted)]">
              {categories.length} especialidades seleccionadas.
            </p>

          </section>
        )}

        {profile.user_type === "professional" && (
          <CareerEditor data={profile} year={year} categories={categories}
            change={values => { setDirty(true); setProfile(current => current ? { ...current, ...values } : current); }} />
        )}

        {/* PRIVACIDAD */}

        <section id="privacidad" className="space-y-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 md:p-8">

          <div>
            <h2 className="text-xl font-bold">
              Privacidad y seguridad
            </h2>

            <p className="mt-1 text-sm text-[var(--muted)]">
              Tú decides cómo quieres aparecer en NextVoice.
            </p>
          </div>

          {profile.user_type === "professional" ? (
            <div>
              <label className="mb-2 block text-sm font-medium">
                Visibilidad del perfil
              </label>

              <select
                value={profile.profile_visibility}
                onChange={(e) =>
                  updateField(
                    "profile_visibility",
                    e.target.value as Profile["profile_visibility"]
                  )
                }
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3"
              >
                <option value="public">Público</option>
                <option value="private">Privado</option>
              </select>

              <p className="mt-2 text-xs text-[var(--muted)]">
                Un perfil privado queda oculto. Si lo vuelves a hacer público, las demos y los vídeos publicados volverán a estar disponibles. Para evitarlo, retíralos en Mis demos y Mis vídeos.
              </p>
            </div>
          ) : (
            <p className="text-sm text-[var(--muted)]">
              Tu perfil de aficionado es privado y no aparece en el directorio.
            </p>
          )}

          <label className="flex items-center justify-between gap-4 rounded-xl bg-[var(--background)] p-4">
            <span>
              <span className="block text-sm font-semibold">
                Mostrar mi ubicación
              </span>

              <span className="mt-1 block text-xs text-[var(--muted)]">
                Permitir que otros usuarios vean tu ciudad.
              </span>
            </span>

            <input
              type="checkbox"
              checked={profile.show_location}
              onChange={(e) =>
                updateField("show_location", e.target.checked)
              }
              className="h-5 w-5 accent-[var(--secondary)]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 rounded-xl bg-[var(--background)] p-4">
            <span>
              <span className="block text-sm font-semibold">
                Permitir mensajes
              </span>

              <span className="mt-1 block text-xs text-[var(--muted)]">
                Preferencia para la próxima versión de mensajería. Aún no se envían mensajes.
              </span>
            </span>

            <input
              type="checkbox"
              checked={profile.allow_messages}
              onChange={(e) =>
                updateField("allow_messages", e.target.checked)
              }
              className="h-5 w-5 accent-[var(--secondary)]"
            />
          </label>

          {profile.user_type === "professional" && (
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold">Primer contacto desde tu ficha</legend>
              {profile.allow_messages && preferences.map(option => (
                <label key={option.id} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-sm has-checked:border-[var(--secondary)]">
                  <input type="radio" name="contact_preference" value={option.id}
                    className="h-5 w-5 shrink-0 accent-[var(--secondary)]"
                    checked={profile.contact_preference === option.id}
                    onChange={() => updateField("contact_preference", option.id)} />
                  {option.label}
                </label>
              ))}
              <div aria-live="polite" className="rounded-xl bg-[var(--background)] p-4 text-sm">
                {(["professional", "fan"] as const).map(sender => (
                  <div key={sender} className="flex justify-between gap-2 py-1">
                    <span>{sender === "professional" ? "Profesionales" : "Aficionados"}</span>
                    <strong className="text-[var(--secondary)]">{previewContact(profile.allow_messages,
                      profile.profile_visibility === "public", profile.contact_preference, sender)}</strong>
                  </div>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                {!profile.allow_messages ? "Has desactivado los mensajes. Conservaremos tu opción para cuando vuelvas a activarlos."
                  : profile.profile_visibility !== "public" ? "Tu ficha está oculta. La opción se aplicará cuando la hagas pública."
                  : "Cada usuario elige su tipo de cuenta al registrarse. Si prefieres revisar cada contacto, pide solicitud a todos."}
              </p>
            </fieldset>
          )}

        </section>

        {/* MENSAJES */}

        {errorMessage && (
          <p role="alert" className="rounded-xl bg-red-500/10 p-4 text-sm text-red-300">
            {errorMessage}
          </p>
        )}

        {/* GUARDAR */}
        <p className="text-sm text-[var(--muted)]">Al guardar volverás a tu ficha. Las demos y el vídeo se guardan por separado.</p>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-[var(--primary)] px-6 py-4 font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {saving ? "Guardando cambios..." : "Guardar mi perfil"}
        </button>

        </fieldset>
      </form>
    </div>
  );
}
