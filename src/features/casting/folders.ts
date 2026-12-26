export type Folder = {id:string; name:string};
export type Entry = {id:string; folder_id:string; professional_id:string|null; demo_id:string|null};

export function cleanName(input:string) {
  const name = input.trim().replace(/\s+/gu," ");
  return Array.from(name).length <= 60 && !/[\p{Cc}]/u.test(name) ? name : "";
}

export function contents(entries:Entry[], folder:string) {
  const people = new Set<string>();
  const demos = new Set<string>();
  for (const row of entries) {
    if (row.folder_id !== folder) continue;
    if (row.professional_id) people.add(row.professional_id);
    if (row.demo_id) demos.add(row.demo_id);
  }
  return { people, demos };
}

export function totals(people:number, demos:number) {
  return people + (people === 1 ? " perfil" : " perfiles") + " · " +
    demos + (demos === 1 ? " demo" : " demos");
}

export function removalWarning(count:number) {
  return count > 0 ? "¿Quitar de Mi selección? También se quitará de " +
    count + (count === 1 ? " carpeta." : " carpetas.") : "";
}
