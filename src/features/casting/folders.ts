export type Folder = {id:string; name:string; color:string};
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

export const colors = [
  ["violet","Violeta","#ccadff"],
  ["sky","Cielo","#8edfff"],
  ["sage","Salvia","#99dfbf"],
  ["amber","Ámbar","#ffcd8b"],
  ["rose","Rosa","#ffabc7"],
] as const;

export function tint(key:string) {
  return (colors.find(row => row[0] === key) ?? colors[0])[2];
}

export type Choice = { id:string; title:string; professional:boolean };
export function saveArgs(viewer:string, item:Choice, folder:string|null, name:string, color:string) {
  const clean = cleanName(name);
  if (!viewer || !item.id || (!folder && (!clean || !colors.some(row => row[0] === color)))) return null;
  return { p_viewer:viewer, p_kind:item.professional ? "person" : "demo", p_target:item.id,
    p_folder:folder || null, p_name:folder ? null : clean, p_color:folder ? null : color };
}
