export type SavedPerson = {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  categories: string[];
  languages: string | null;
  availability: string | null;
};

export function orderedPeople(ids: string[], rows: SavedPerson[]) {
  const people = new Map(rows.map(row => [row.id, row]));
  return [...new Set(ids)].map(id => ({ id, person: people.get(id) ?? null }));
}

function clean(value: string) {
  return value.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function matchesPerson(person: SavedPerson | null, query: string, label: (id: string) => string) {
  if (!clean(query)) return true;
  if (!person) return false;
  return clean([person.full_name, person.username, person.languages, ...person.categories.map(label)].join(" "))
    .includes(clean(query));
}
