import type { Category } from "./categories";
import type { DirectoryCareer } from "./career";

export const directoryColumns = "id, username, full_name, avatar_url, bio, location, categories, experience, availability, languages, voice_sex, voice_tones, voice_ages, accents, source_languages, target_languages, sound_skills";

export type Professional = DirectoryCareer & {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
  categories: Category[];
};

export function profilePath(username: string | null) {
  return username && /^[a-zA-Z0-9_-]{1,40}$/.test(username)
    ? `/profesionales/${username}` : null;
}
