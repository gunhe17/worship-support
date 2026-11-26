let active = 0;

function announce() {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("worship:progress", { detail: active }));
}

export function begin(): () => void {
  active += 1;
  announce();
  let ended = false;
  return () => {
    if (ended) return;
    ended = true;
    active = Math.max(0, active - 1);
    announce();
  };
}

export function onProgress(handler: (active: number) => void): () => void {
  const listener = (event: Event) => handler((event as CustomEvent<number>).detail);
  window.addEventListener("worship:progress", listener);
  return () => window.removeEventListener("worship:progress", listener);
}
