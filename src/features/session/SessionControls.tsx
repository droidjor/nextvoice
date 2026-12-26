"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { endSession, sessionAction } from "./session";

export function SessionGuard({viewer}:{viewer:string}) {
  useEffect(() => {
    const client = createClient();
    const {data:{subscription}} = client.auth.onAuthStateChange((event,session) => {
      const action = sessionAction(event,viewer,session?.user.id);
      if (action === "login") window.location.replace("/login");
      if (action === "reload") window.location.reload();
    });
    function hide(event:PageTransitionEvent) {
      if (event.persisted) document.body.style.visibility = "hidden";
    }
    function restore(event:PageTransitionEvent) {
      // Una página restaurada desde memoria puede pertenecer a otra sesión.
      if (event.persisted) window.location.reload();
    }
    window.addEventListener("pagehide",hide);
    window.addEventListener("pageshow",restore);
    return () => {
      subscription.unsubscribe();
      window.removeEventListener("pagehide",hide);
      window.removeEventListener("pageshow",restore);
    };
  },[viewer]);
  return null;
}

export function SignOutButton({disabled=false}:{disabled?:boolean}) {
  const lock = useRef(false);
  const [busy,setBusy] = useState(false);
  const [failed,setFailed] = useState(false);

  async function leave() {
    if (lock.current || disabled) return;
    if (!window.confirm("¿Cerrar sesión en este navegador? Perderás los cambios sin guardar.")) return;
    lock.current = true;
    setBusy(true);
    setFailed(false);
    const ok = await endSession(options => createClient().auth.signOut(options));
    if (ok) {
      // Navegación completa para descartar el estado del área privada.
      window.location.replace("/login");
      return;
    }
    lock.current = false;
    setBusy(false);
    setFailed(true);
  }

  return <>
    <button className="nv-outline" type="button" disabled={busy || disabled} onClick={leave}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M9 12h12m-5-5 5 5-5 5"/>
      </svg>
      {busy ? "Cerrando sesión…" : "Cerrar sesión"}
    </button>
    {failed && <p className="w-full text-sm text-rose-200" role="alert">
      No se pudo confirmar el cierre. Comprueba tu conexión y vuelve a intentarlo.
    </p>}
  </>;
}
