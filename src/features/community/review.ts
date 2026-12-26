export const states={
  pending:"En revisión",approved:"Aprobada",rejected:"Rechazada",hidden:"Oculta"
} as const;
export type State=keyof typeof states;
export const reasons={
  rights:"Revisar derechos o permisos",content:"Contenido inadecuado",
  quality:"Problema técnico de audio o vídeo",offtopic:"La toma no corresponde al reto"
} as const;
export type Reason=keyof typeof reasons;
export type Decision=Exclude<State,"pending">;
export type ReviewRow={reports?:Reason[];id:string;state:"pending"|"approved";kind:"audio"|"video";duration_ms:number;submitted_at:string};

export function allowedDecision(state:State,decision:string|null,reason:string|null) {
  if(decision==="approved") return state==="pending" && reason===null;
  if(!reason || !Object.prototype.hasOwnProperty.call(reasons,reason)) return false;
  return (state==="pending" && decision==="rejected") || (state==="approved" && decision==="hidden");
}
export function reviewable(viewer:string,owner:string,state:State) {
  return !!viewer && !!owner && viewer!==owner && (state==="pending" || state==="approved");
}
