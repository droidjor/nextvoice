export type Draft={revision:string;kind:"audio"|"video";duration_ms:number;size_bytes:number};
export const challenge="el-quinto-eco";
export const draftBucket="nextvoice-borradores";

export function draftFormat(mime:string|null) {
  if(mime==="audio/mpeg") return {kind:"audio",limit:3145728} as const;
  if(mime==="video/mp4") return {kind:"video",limit:20971520} as const;
  return null;
}
export function draftPath(uid:string,draft:Draft) {
  return [uid,challenge,draft.revision+(draft.kind==="audio"?".mp3":".mp4")].join("/");
}
export function matchesDraft(expected:string|null,draft:Draft|null) {
  return expected===(draft?.revision ?? "new");
}
