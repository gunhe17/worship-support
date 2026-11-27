"use client";

import { useEffect, useRef } from "react";

import { cx } from "@/lib/cx";
import { focusables } from "@/ui/useFocusTrap";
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
  const { mounted, leaving } = usePresence(open, null, 160);
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      if (panel.current) focusables(panel.current)[0]?.focus();
    });
    const outside = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) close.current();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      close.current();
      trigger.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", key, true);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", key, true);
    };
  }, [open, wrapper, trigger]);

  if (!mounted) return null;
  return (
    <div
      ref={panel}
      id={id}
      role="region"
      aria-label={label}
      className={cx(
        "absolute top-full z-40 mt-2 rounded-md border border-line bg-canvas shadow-floating",
        align === "end" ? "right-0" : "left-0",
        leaving ? "exit-fade" : "enter-fade",
        className,
      )}
    >
      {children}
    </div>
  );
}
