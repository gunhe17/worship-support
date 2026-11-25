"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import Popup from "@/ui/Popup";

const BACK = "__back__";

export default function LeaveGuard({ dirty, fallback }: { dirty: boolean; fallback: string }) {
  const router = useRouter();
  const [target, setTarget] = useState<string | null>(null);
  const leaving = useRef(false);

  useEffect(() => {
    if (!dirty) return;
    const unload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      event.preventDefault();
      event.stopPropagation();
      setTarget(url.pathname + url.search + url.hash);
    };
    const pop = () => {
      if (leaving.current || window.history.state?.worshipGuard) return;
      window.history.pushState({ ...window.history.state, worshipGuard: true }, "", window.location.href);
      setTarget(BACK);
    };
    if (!window.history.state?.worshipGuard) {
      window.history.pushState({ ...window.history.state, worshipGuard: true }, "", window.location.href);
    }
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
      window.removeEventListener("popstate", pop);
    };
  }, [dirty]);

  return (
    <Popup
      confirm={
        target
          ? {
              title: "변경사항을 버릴까요?",
              detail: "저장하지 않은 내용은 사라져요",
              action: "변경사항 버리기",
              cancel: "계속 편집",
              danger: true,
              run: async () => {
                leaving.current = true;
                if (target !== BACK) {
                  router.push(target);
                  return;
                }
                const here = window.location.href;
                window.history.go(-2);
                window.setTimeout(() => {
                  if (window.location.href === here) router.replace(fallback);
                }, 400);
              },
            }
          : null
      }
      onClose={() => setTarget(null)}
    />
  );
}
