"use client";

import { useEffect, useRef } from "react";

const focusable = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(focusable)).filter((element) => element.offsetParent !== null || element === document.activeElement);
}

export default function useFocusTrap(active: boolean, root: React.RefObject<HTMLElement | null>, onEscape?: () => void) {
  const escape = useRef(onEscape);
  escape.current = onEscape;

  useEffect(() => {
    if (!active) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const frame = window.requestAnimationFrame(() => {
      const element = root.current;
      if (!element || element.contains(document.activeElement)) return;
      const preferred = element.querySelector<HTMLElement>("[data-autofocus]");
      (preferred ?? focusables(element)[0] ?? element).focus();
    });
    const handler = (event: KeyboardEvent) => {
      const element = root.current;
      if (!element) return;
      if (event.key === "Escape") {
        event.stopPropagation();
        escape.current?.();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables(element);
      if (items.length === 0) {
        event.preventDefault();
        element.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || !element.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !element.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handler, true);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handler, true);
      if (opener && opener.isConnected) opener.focus();
    };
  }, [active, root]);
}
