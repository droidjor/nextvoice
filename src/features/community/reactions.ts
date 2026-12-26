export const collection=[
  ["sublime","Sublime"],["encanta","Me encanta"],["estelar","Estelar"],["florece","Florece"],["de-piedra","¡De piedra!"]
] as const;
export type Choice=typeof collection[number][0];
export type Summary={selected:Choice|null;counts:Record<Choice,number>};
export function validChoice(value:unknown):value is Choice {
  return collection.some(([key])=>key===value);
}
export function nextChoice(selected:Choice|null,pressed:Choice) {
  return selected===pressed?"none":pressed;
}
export function summary(row:Record<string,unknown>):Summary {
  function count(key:Choice) {
    const n=row[key];
    if(typeof n!=="number" || !Number.isSafeInteger(n) || n<0) throw new Error("Recuento inválido");
    return n;
  }
  const counts={sublime:count("sublime"),encanta:count("encanta"),estelar:count("estelar"),florece:count("florece"),"de-piedra":count("de-piedra")};
  const selected=row.selected;
  if(selected!==null && (!validChoice(selected) || !counts[selected])) throw new Error("Reacción inválida");
  return {counts,selected};
}
