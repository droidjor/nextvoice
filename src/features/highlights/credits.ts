export type Credit = {
  slot:number; title:string; credit:string; work_year:number|null;
  demo_id:string|null; video_id:string|null;
};
export type MediaChoice = {id:string; title:string};
export const fields = "slot,title,credit,work_year,demo_id,video_id";

export function reorder(rows:Credit[], index:number, step:1|-1) {
  const target = index + step;
  if (!rows[index] || !rows[target]) return rows;
  const next = rows.slice();
  [next[index],next[target]] = [next[target],next[index]];
  return next;
}

export function linkOf(row:Credit) {
  return row.demo_id ? "audio:"+row.demo_id : row.video_id ? "video:"+row.video_id : "";
}

export function validate(rows:Credit[], audio:MediaChoice[], videos:MediaChoice[]) {
  if (rows.length > 3) return "Puedes destacar hasta tres trabajos.";
  for (const [i,row] of rows.entries()) {
    const prefix = "Trabajo " + (i+1) + ". ";
    for (const [text,limit] of [[row.title,100],[row.credit,90]] as const) {
      if (!text.trim() || Array.from(text.trim()).length > limit ||
        Array.from(text).some(c => c.charCodeAt(0)<32 || c.charCodeAt(0)===127))
        return prefix + "Revisa el título (1–100 caracteres) y la función (1–90).";
    }
    const year = row.work_year;
    if (year !== null && (!Number.isInteger(year) || year < 1000 || year > 9999))
      return prefix + "Indica un año de cuatro cifras o deja el campo vacío.";
    if ((row.demo_id && row.video_id) ||
        (row.demo_id !== null && !audio.some(a=>a.id===row.demo_id)) ||
        (row.video_id !== null && !videos.some(v=>v.id===row.video_id)))
      return prefix + "Elige un archivo publicado o selecciona Sin archivo.";
  }
  return "";
}

export function prepare(rows:Credit[]) {
  return rows.map((row,i)=>({...row,slot:i+1,title:row.title.trim(),credit:row.credit.trim()}));
}

export function libraryProblem(section:string, status:number, code:string) {
  const ref = /^(?:PGRST[0-9]{3}|[0-9A-Z]{5})$/.test(code) ? " · "+code : "";
  const prefix = "No se pudieron cargar "+section+" ("+(status || "sin conexión")+ref+"). ";
  if (status===401) return prefix+"Vuelve a iniciar sesión.";
  if (status===403 || code==="42501") return prefix+"Acceso denegado.";
  if (code==="PGRST205" || code==="42P01") return prefix+"La tabla no está disponible en la API.";
  return prefix+"Vuelve a intentarlo.";
}
