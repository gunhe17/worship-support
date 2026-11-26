"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { begin, onProgress } from "@/lib/progress";

export default function ProgressBar() {
  const path = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(0);
  const [visible, setVisible] = useState(false);
  const running = useRef(false);
  const timer = useRef<number | null>(null);
  const navigation = useRef<(() => void) | null>(null);
  const pending = useRef<number | null>(null);

  useEffect(() => {
    const stop = () => {
      if (timer.current !== null) window.clearInterval(timer.current);
      timer.current = null;
    };
    const start = () => {
      if (pending.current !== null) window.clearTimeout(pending.current);
      pending.current = null;
      if (running.current) return;
      running.current = true;
      stop();
      setVisible(true);
      setValue(18);
      timer.current = window.setInterval(() => {
        setValue((current) => current + (99 - current) * (current < 70 ? 0.22 : 0.06));
      }, 120);
    };
    const finish = () => {
      if (!running.current) return;
      running.current = false;
      stop();
      setValue(100);
      window.setTimeout(() => {
        if (running.current) return;
        setVisible(false);
        window.setTimeout(() => !running.current && setValue(0), 260);
      }, 260);
    };
    const settle = () => {
      if (pending.current !== null) window.clearTimeout(pending.current);
      pending.current = window.setTimeout(() => {
        pending.current = null;
        finish();
      }, 180);
    };
    const off = onProgress((active) => (active > 0 ? start() : settle()));
    return () => {
      off();
      stop();
    };
  }, []);

  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      navigation.current?.();
      navigation.current = begin();
    };
    const back = () => {
      navigation.current?.();
      navigation.current = begin();
    };
    document.addEventListener("click", click, true);
    window.addEventListener("popstate", back);
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("popstate", back);
    };
  }, []);

  useEffect(() => {
    navigation.current?.();
    navigation.current = null;
  }, [path, params]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px]">
      <div
        className="progress-bar h-full origin-left"
        style={{
          transform: `scaleX(${value / 100})`,
          opacity: visible ? 1 : 0,
          transition: `transform ${value === 0 ? 0 : 200}ms ease-out, opacity 260ms ease`,
        }}
      />
    </div>
  );
}
