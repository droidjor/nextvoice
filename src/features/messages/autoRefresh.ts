type Visibility = Pick<Document, "hidden" | "addEventListener" | "removeEventListener">;

// Esperar a que termine cada lectura antes de programar la siguiente.
export function watchThread(
  page: Visibility,
  read: (signal: AbortSignal) => Promise<void>,
  onFailure: () => void,
  interval = 4000,
  immediate = false,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let active: AbortController | undefined;
  let stopped = false;
  let delay = interval;

  function pause() {
    clearTimeout(timer);
    active?.abort();
    active = undefined;
  }

  function schedule() {
    if (!stopped && !page.hidden) timer = setTimeout(tick, delay);
  }

  async function tick() {
    if (stopped || page.hidden || active) return;
    const controller = new AbortController();
    active = controller;
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      await read(controller.signal);
      if (controller.signal.aborted) throw new Error();
      delay = interval;
    } catch {
      if (active !== controller) return;
      delay = Math.min(delay * 2, 30000);
      onFailure();
    } finally {
      clearTimeout(timeout);
      if (active === controller) {
        active = undefined;
        schedule();
      }
    }
  }

  function visibility() {
    pause();
    if (!page.hidden) void tick();
  }

  page.addEventListener("visibilitychange", visibility);
  if (immediate) void tick();
  else schedule();
  return () => {
    stopped = true;
    pause();
    page.removeEventListener("visibilitychange", visibility);
  };
}

export function followLatest(log: Pick<HTMLElement, "scrollHeight" | "clientHeight" | "scrollTop">) {
  return log.scrollHeight - log.clientHeight - log.scrollTop <= 48;
}
