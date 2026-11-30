"use client";

import { useEffect, useRef } from "react";

const focusable = [
  "a[href]:not([tabindex='-1'])",
  "button:not([disabled]):not([tabindex='-1'])",
  "input:not([disabled]):not([type='hidden']):not([tabindex='-1'])",
  "select:not([disabled]):not([tabindex='-1'])",
  "textarea:not([disabled]):not([tabindex='-1'])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

const layers: symbol[] = [];

export function openLayer(): symbol {
  const layer = Symbol();
  layers.push(layer);
  return layer;
}

export function closeLayer(layer: symbol) {
  const index = layers.indexOf(layer);
  if (index >= 0) layers.splice(index, 1);
}

export function isTopLayer(layer: symbol): boolean {
  return layers[layers.length - 1] === layer;
}

export function focusables(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(focusable)).filter(
    (element) => element.getClientRects().length > 0 && getComputedStyle(element).visibility !== "hidden",
  );
}

export default function useFocusTrap(active: boolean, root: React.RefObject<HTMLElement | null>, onEscape?: () => void, ready = true) {
  const escape = useRef(onEscape);
  escape.current = onEscape;

  useEffect(() => {
    if (!active || !ready) return;
    const layer = openLayer();
    const start = () => {
      const element = root.current;
      if (!element || element.contains(document.activeElement)) return;
      const preferred = element.querySelector<HTMLElement>("[data-autofocus]");
      (preferred ?? focusables(element)[0] ?? element).focus();
    };
    start();
    const key = (event: KeyboardEvent) => {
      const element = root.current;
      if (!element || !isTopLayer(layer)) return;
      if (event.key === "Escape") {
        event.preventDefault();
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
    const enter = (event: FocusEvent) => {
      const element = root.current;
      if (!element || !isTopLayer(layer) || element.contains(event.target as Node)) return;
      start();
    };
    document.addEventListener("keydown", key, true);
    document.addEventListener("focusin", enter, true);
    return () => {
      closeLayer(layer);
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("focusin", enter, true);
    };
  }, [active, ready, root]);

  useEffect(() => {
    if (!active) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => {
      if (opener && opener.isConnected) opener.focus();
    };
  }, [active]);
}
