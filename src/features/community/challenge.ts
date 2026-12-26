export const villainLines = [
  {at:2050, line:"¿Recuerdas aquellos cinco pitidos?"},
  {at:5960, line:"No eran una prueba."},
  {at:8650, line:"Eran una cuenta atrás."},
] as const;

export function currentLine(seconds:number) {
  if(!Number.isFinite(seconds) || seconds<0 || seconds>=11.65) return -1;
  const ms=Math.round(seconds*1000);
  return villainLines.reduce<number>((index,cue,i)=>ms>=cue.at ? i : index,-1);
}
