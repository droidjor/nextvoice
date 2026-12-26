import type {State,Reason} from "./review";
export type Signature="anonymous"|"username";
export type Entry={id:string;state:State;review_reason:Reason|null;signature:Signature;alias_snapshot:string|null};

export function signatureLabel(signature:Signature,alias:string|null) {
  return signature==="anonymous" ? "Participación anónima" : alias ? "@"+alias : "Usuario no disponible";
}

export function submission(signature:string|null,rights:string|null,alias:string|null,shown:string|null) {
  if(rights!=="yes") return null;
  if(signature==="anonymous" && shown===null) return {signature,alias_snapshot:null};
  if(signature==="username" && alias?.trim() && shown===encodeURIComponent(alias))
    return {signature,alias_snapshot:alias};
  return null;
}

export function canWithdraw(entry:Entry|null,id:string|null) {
  return !!entry && ["pending","approved","rejected","hidden"].includes(entry.state) && entry.id===id;
}
