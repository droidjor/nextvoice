export type VisibleClip = {
  id:string; title:string; duration_ms:number; width:number; height:number;
};

export function visibilityChange(status:string,action:string,visible:boolean) {
  if (status === "private" && action === "publish" && visible) return "published";
  if (status === "published" && action === "withdraw") return "private";
  return null;
}

export function clipTabs(audioCount:number, videoCount:number) {
  return ["Perfil", ...(audioCount ? ["Demos"] : []), ...(videoCount ? ["Vídeos"] : []), "Ficha"];
}
