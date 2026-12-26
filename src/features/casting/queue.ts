export type QueueView = { index: number; ready: boolean; message: string };

export function castingQueue(
  audio: HTMLAudioElement, ids: string[], claim: (stop: () => void) => () => void,
  show: (state: QueueView | null) => void, load = fetch,
) {
  let request: AbortController | undefined;
  let release: (() => void) | undefined;
  let url = "";

  function clear() {
    request?.abort();
    request = undefined;
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    if (url) URL.revokeObjectURL(url);
    url = "";
  }

  function dispose() {
    release?.();
    release = undefined;
    clear();
  }

  function stop(message = "") {
    dispose();
    show(message ? { index: -1, ready: false, message } : null);
  }

  async function start(index = 0) {
    if (!ids[index]) return stop("Escucha terminada.");
    clear();
    release ??= claim(() => stop());
    const controller = new AbortController();
    request = controller;
    const { signal } = controller;
    for (let i = index; i < ids.length; i++) {
      show({ index: i, ready: false, message: "Cargando…" });
      try {
        const response = await load("/api/escuchar", {
          cache: "no-store", headers: { "x-nv-demo": ids[i] }, signal,
        });
        if (signal.aborted) return;
        if (response.status === 404) continue;
        if (response.status === 401) return stop("Vuelve a iniciar sesión.");
        if (!response.ok || response.headers.get("content-type") !== "audio/mpeg") {
          throw new Error("Audio no disponible");
        }
        const blob = await response.blob();
        if (signal.aborted) return;
        url = URL.createObjectURL(blob);
        audio.src = url;
        audio.onended = () => {
          if (!signal.aborted && audio.ended) void start(i + 1);
        };
        audio.onerror = () => {
          if (!signal.aborted && audio.error) stop("No se pudo reproducir la demo.");
        };
        show({ index: i, ready: true, message: "" });
        try { await audio.play(); }
        catch {
          if (!signal.aborted) show({ index: i, ready: true, message: "Pulsa reproducir para continuar." });
        }
        return;
      } catch {
        if (!signal.aborted) stop("No se pudo cargar la demo. Vuelve a intentarlo.");
        return;
      }
    }
    stop("No quedan demos disponibles.");
  }
  return { start, stop, dispose };
}
