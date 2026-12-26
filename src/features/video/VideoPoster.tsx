import { useEffect, useState } from "react";

export default function VideoPoster({id,profileId}:{id:string;profileId?:string}) {
  const [url,setUrl] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    const {signal} = controller;
    let local = "";
    async function read() {
      try {
        const response = await fetch(profileId ? "/api/mi-video" : "/api/ver-video",{
          method:profileId ? "POST" : "GET",cache:"no-store",signal,
          headers:{...(profileId ? {"x-nv-profile":profileId} : {}),"x-nv-video":id,"x-nv-poster":"1"},
        });
        if (!response.ok || response.headers.get("content-type") !== "image/webp") return;
        const blob = await response.blob();
        if (signal.aborted) return;
        local = URL.createObjectURL(blob);
        setUrl(local);
      } catch { /* La selección y la reproducción siguen disponibles sin carátula. */ }
    }
    void read();
    return () => {
      controller.abort();
      if (local) URL.revokeObjectURL(local);
    };
  },[id,profileId]);
  return <span aria-hidden="true" className="nv-cover-image"
    style={url ? {backgroundImage:"url("+url+")"} : undefined}>{!url && "▶"}</span>;
}
