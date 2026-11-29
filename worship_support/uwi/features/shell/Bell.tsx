"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useShell } from "@/features/shell/ShellContext";
import { api } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";
import Icon from "@/ui/Icon";

export function badge(unread: number): string | null {
  if (unread <= 0) return null;
  return unread > 99 ? "99+" : String(unread);
}

export default function Bell() {
  const path = usePathname() ?? "/";
  const { panel, setPanel } = useShell();
  const [unread, setUnread] = useState(0);
  const [waiting, setWaiting] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    const load = () =>
      api
        .notifications()
        .then((data) => {
          setUnread(data.unread);
          setWaiting(data.needs_response);
        })
        .catch(() => undefined);
    void load();
    const off = on("notifications", load);
    const offFresh = on("fresh", load);
    window.addEventListener("focus", load);
    return () => {
      off();
      offFresh();
      window.removeEventListener("focus", load);
    };
  }, [path]);

  useEffect(() => {
    if (panel === "notifications") wasOpen.current = true;
    else if (wasOpen.current) {
      wasOpen.current = false;
      button.current?.focus();
    }
  }, [panel]);

  const shown = badge(unread || waiting);
  const label = unread ? `알림, 안 읽은 알림 ${unread > 99 ? "99개 넘게" : `${unread}개`}` : waiting ? `알림, 답할 요청 ${waiting}개` : "알림";
  const dot = shown ? (
    <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-caption leading-none font-semibold text-on-emphasis ring-2 ring-canvas-muted">
      {shown}
    </span>
  ) : null;
  const classes = "bell-ring press relative size-icon-button items-center justify-center rounded-full text-fg-muted transition-colors duration-(--motion-duration-micro) hover:bg-transparent-hover hover:text-fg";

  return (
    <>
      <Link href="/notifications" aria-label={label} title="알림" className={cx(classes, "inline-flex lg:hidden")}>
        <Icon name="bell" />
        {dot}
      </Link>
      <button
        ref={button}
        type="button"
        aria-label={label}
        title="알림"
        aria-expanded={panel === "notifications"}
        aria-controls="notification-panel"
        onClick={() => setPanel(panel === "notifications" ? null : "notifications")}
        className={cx(classes, "hidden lg:inline-flex", panel === "notifications" && "bg-accent-muted text-fg")}
      >
        <Icon name="bell" />
        {dot}
      </button>
    </>
  );
}
