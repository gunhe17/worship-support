"use client";

import { useEffect } from "react";

const gap = 150;
const queue: string[] = [];
let region: HTMLElement | null = null;
let speaking = false;

function host(): HTMLElement {
  const modals = document.querySelectorAll<HTMLElement>("[aria-modal='true']:not([data-leaving])");
  return modals[modals.length - 1] ?? document.body;
}

function speak(text: string) {
  if (!region) {
    speaking = false;
    return;
  }
  const target = host();
  if (region.parentElement !== target) {
    region.textContent = "";
    target.appendChild(region);
    window.setTimeout(() => speak(text), gap);
    return;
  }
  region.textContent = region.textContent === text ? `${text}\u00a0` : text;
  window.setTimeout(() => {
    speaking = false;
    next();
  }, gap);
}

function next() {
  if (speaking || !region) return;
  const text = queue.shift();
  if (text === undefined) return;
  speaking = true;
  speak(text);
}

export function announce(text: string) {
  queue.push(text);
  next();
}

export default function Announcer() {
  useEffect(() => {
    const element = document.createElement("div");
    element.setAttribute("aria-live", "polite");
    element.setAttribute("aria-atomic", "true");
    element.className = "sr-only";
    document.body.appendChild(element);
    region = element;
    next();
    return () => {
      element.remove();
      region = null;
    };
  }, []);

  return null;
}
