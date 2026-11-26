const hues = [0, 50, -40, 24];

export function burst(origin?: Element | null) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = origin instanceof HTMLElement && origin !== document.body ? origin.getBoundingClientRect() : null;
  const x = box ? box.left + box.width / 2 : window.innerWidth / 2;
  const y = box ? box.top + box.height / 2 : window.innerHeight / 3;
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:80;overflow:hidden";
  document.body.appendChild(layer);
  const runs = Array.from({ length: 22 }, (_, index) => {
    const dot = document.createElement("span");
    const size = 5 + Math.random() * 6;
    const hue = hues[index % hues.length];
    dot.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:9999px;background:hsl(calc(var(--w-brand-h) + ${hue}) 90% 66%);box-shadow:0 0 10px hsl(calc(var(--w-brand-h) + ${hue}) 90% 66% / 0.8)`;
    layer.appendChild(dot);
    const angle = (Math.PI * 2 * index) / 22 + Math.random() * 0.4;
    const distance = 60 + Math.random() * 70;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    return dot.animate(
      [
        { transform: "translate(0, 0) scale(0.4)", opacity: 1 },
        { transform: `translate(${dx * 0.8}px, ${dy * 0.8}px) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy + 36}px) scale(0.6)`, opacity: 0 },
      ],
      { duration: 820 + Math.random() * 240, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    ).finished;
  });
  Promise.allSettled(runs).then(() => layer.remove());
}
