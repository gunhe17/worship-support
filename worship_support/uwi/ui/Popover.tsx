"use client";

import { useEffect, useRef } from "react";

import { cx } from "@/lib/cx";
import { closeLayer, focusables, isTopLayer, openLayer } from "@/ui/useFocusTrap";
import usePresence from "@/ui/usePresence";

export default function Popover({
  open,
  onClose,
  wrapper,
  trigger,
  id,
  label,
  align = "start",
  className,
  children,
}: {
  open: boolean;
  onClose: () => void;
  wrapper: React.RefObject<HTMLElement | null>;
  trigger: React.RefObject<HTMLElement | null>;
  id: string;
  label: string;
  align?: "start" | "end";
  className?: string;
  children: React.ReactNode;
}) {
  const { mounted, leaving } = usePresence(open, null, 200);
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const layer = openLayer();
    const items = () => (panel.current ? focusables(panel.current).filter((element) => element.getAttribute("role") === "menuitem") : []);
    const frame = window.requestAnimationFrame(() => items()[0]?.focus());
    const outside = (event: MouseEvent) => {
      if (!wrapper.current || wrapper.current.contains(event.target as Node)) return;
      const inside = panel.current?.contains(document.activeElement);
      close.current();
      if (inside) trigger.current?.focus();
    };
    const key = (event: KeyboardEvent) => {
      if (!isTopLayer(layer)) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close.current();
        trigger.current?.focus();
        return;
      }
      if (event.key === "Tab") {
        close.current();
        return;
      }
      const list = items();
      if (list.length === 0 || !panel.current?.contains(document.activeElement)) return;
      const index = list.indexOf(document.activeElement as HTMLElement);
      const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: list.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      list[(next + list.length) % list.length].focus();
    };
    document.addEventListener("mousedown", outside, true);
    document.addEventListener("keydown", key, true);
    return () => {
      closeLayer(layer);
      window.cancelAnimationFrame(frame);
      document.removeEventListener("mousedown", outside, true);
      document.removeEventListener("keydown", key, true);
    };
  }, [open, wrapper, trigger]);

  if (!mounted) return null;
  return (
    <div
      ref={panel}
      id={id}
      role="menu"
      aria-label={label}
      className={cx(
        "absolute top-full z-40 mt-1 max-h-screen min-w-overlay-xsmall overflow-auto rounded-lg bg-canvas-overlay py-2 shadow-floating-small",
        align === "end" ? "right-0" : "left-0",
        leaving ? "exit-fade" : "enter-overlay",
        className,
      )}
    >
      {children}
    </div>
  );
}
