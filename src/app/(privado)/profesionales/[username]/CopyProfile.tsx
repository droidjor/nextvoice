"use client";

import { useState } from "react";

export default function CopyProfile({path}:{path:string}) {
  const [result, setResult] = useState("");
  async function copy() {
    const url = window.location.origin + path;
    try {
      await navigator.clipboard.writeText(url);
      setResult("ok");
    } catch {
      setResult(url);
    }
  }
  return (
    <div className="nv-copy-link">
      <button type="button" className="nv-outline" onClick={copy}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M10 14l4-4M7 12l-2 2a4 4 0 0 0 6 6l3-3M17 12l2-2a4 4 0 0 0-6-6l-3 3" />
        </svg>
        Copiar enlace
      </button>
      <span role="status">{result === "ok" ? "Enlace copiado · Se requiere sesión" : result ? "Selecciona y copia el enlace" : ""}</span>
      {result && result !== "ok" && (
        <input aria-label="Enlace del perfil" readOnly value={result} onFocus={e => e.currentTarget.select()} />
      )}
    </div>
  );
}
