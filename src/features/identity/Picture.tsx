"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Kind } from "./crop";

type RequestItem = {key:string; receive:(url:string)=>void};
type Field = "profile_id"|"username";
const pending = new Map<string,RequestItem[]>();

// Agrupar las tarjetas de la misma vista sin conservar imágenes entre sesiones.
function enqueue(field:Field,kind:Kind,item:RequestItem) {
  const group = field+kind;
  const queue = pending.get(group);
  if (queue) { queue.push(item); return; }
  pending.set(group,[item]);
  queueMicrotask(async()=>{
    const batch = pending.get(group) ?? [];
    pending.delete(group);
    const keys = [...new Set(batch.map(r=>r.key))];
    try {
      const db = createClient();
      for (let i=0;i<keys.length;i+=20) {
        const {data,error} = await db.from("nv_visible_pictures").select("profile_id,username,webp")
          .eq("kind",kind).in(field,keys.slice(i,i+20));
        if (error || !data) continue;
        for (const row of data) {
          for (const req of batch) if (req.key===row[field]) req.receive("data:image/webp;base64,"+row.webp);
        }
      }
    } catch { /* Mantener las iniciales o la portada predeterminada. */ }
  });
}

type Props = {id?:string; alias?:string; legacy?:string|null; kind?:Kind; initials?:string; large?:boolean};
export default function Picture(props:Props) {
  if (props.kind==="cover" && props.id) return <Cover key={props.id} id={props.id} legacy={props.legacy} />;
  return <Avatar {...props} />;
}

function Cover({id,legacy}:{id:string;legacy?:string|null}) {
  const [url,setUrl] = useState("");
  const [failure,fail] = useState("");
  const [attempt,retry] = useState(0);
  useEffect(()=>{
    const controller = new AbortController();
    const {signal} = controller;
    let local = "";
    async function read() {
      try {
        const res = await fetch("/api/mi-imagen?cover="+encodeURIComponent(id),{cache:"no-store",signal});
        if (signal.aborted) return;
        if (res.status===204) {
          const previous = legacy?.trim();
          if (previous && /^https?:\/\//i.test(previous)) setUrl(previous);
          return;
        }
        if (!res.ok || res.headers.get("content-type")!=="image/webp") {
          fail("HTTP "+res.status);
          return;
        }
        const blob = await res.blob();
        if (signal.aborted) return;
        local = URL.createObjectURL(blob);
        setUrl(local);
      } catch { if (!signal.aborted) fail("conexión"); }
    }
    void read();
    return ()=>{controller.abort(); if (local) URL.revokeObjectURL(local);};
  },[id,legacy,attempt]);
  if (failure) return <button type="button" className="nv-cover-retry" onClick={()=>{
    setUrl(""); fail(""); retry(n=>n+1);
  }}>Portada no disponible ({failure}) · Reintentar</button>;
  if (!url) return null;
  return <Image alt="" width={1200} height={720} className="nv-portrait nv-picture-cover"
    src={url} loading="eager" unoptimized referrerPolicy="no-referrer" onError={()=>fail("imagen")} />;
}

function Avatar({id,alias,legacy,initials="",large=false}:Props) {
  const kind = "avatar";
  const key = id || (alias && /^@[a-z0-9_-]{1,40}$/i.test(alias) ? alias.slice(1) : "");
  const field = id ? "profile_id" : "username";
  const token = field+kind+key;
  const [picture,setPicture] = useState({token:"",url:""});
  useEffect(()=>{
    if (!key) return;
    let active = true;
    enqueue(field,"avatar",{key,receive:url=>{if (active) setPicture({token,url});}});
    return ()=>{active=false;};
  },[key,field,token]);
  const url = token===picture.token ? picture.url : "";
  const previous = legacy?.trim();
  const src = url || (previous && /^https?:\/\//i.test(previous) ? previous : "");
  if (!src && !initials) return null;
  const cls = "nv-face"+(large ? " nv-face-lg" : "");
  if (src && !url) return <Image alt="" width={96} height={96}
    unoptimized referrerPolicy="no-referrer" className={cls} src={src} />;
  return <span aria-hidden="true" className={cls}
    style={src ? {backgroundImage:"url("+JSON.stringify(src)+")"} : undefined}>{!src && initials}</span>;
}
