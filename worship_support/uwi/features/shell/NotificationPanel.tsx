"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import NotificationList from "@/features/notifications/NotificationList";
import { api, type Notice, type Notices } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";
import Panel from "@/ui/Panel";
import { RowSkeleton } from "@/ui/Skeleton";
import { Failed } from "@/ui/State";
import useLoad from "@/ui/useLoad";

export default function NotificationPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [mounted, setMounted] = useState(open);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setLeaving(false);
      return;
    }
    setLeaving(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setLeaving(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!mounted) return null;
  return <Sheet onClose={onClose} leaving={leaving} />;
}

function Sheet({ onClose, leaving }: { onClose: () => void; leaving: boolean }) {
  const path = usePathname() ?? "/";
  const { data, error, loading, reload, setData } = useLoad<Notices>(() => api.notifications());
  const close = useCallback(() => onClose(), [onClose]);
  const unread = useMemo(() => new Set((data?.items ?? []).filter((item) => !item.read).map((item) => item.id)), [data]);

  useEffect(() => on("notifications", reload), [reload]);
  useEffect(() => {
    const outside = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest) return;
      if (target.closest('#notification-panel, [aria-controls="notification-panel"], [role="dialog"], [role="alertdialog"]')) return;
      close();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [close]);
  useEffect(() => {
    if (path.startsWith("/notifications")) close();
  }, [path, close]);

  const settle = (id: string, state: Notice["action_state"]) =>
    setData((current) => (current ? { ...current, items: current.items.map((item) => (item.id === id ? { ...item, action_state: state } : item)) } : current));

  return (
    <div id="notification-panel" className={cx("fixed top-header right-3 bottom-3 z-40 hidden w-panel overflow-hidden rounded-lg border border-line bg-surface shadow-overlay lg:flex", leaving ? "exit-slide" : "enter-slide")}>
      <Panel
        title="알림"
        subtitle={
          <span className="flex items-center gap-3">
            {data ? <span>안 읽은 알림 {data.unread}개 · 시간순</span> : null}
            <Link href="/notifications" className="press inline-flex min-h-touch items-center rounded-full px-1 font-semibold text-accent-text underline underline-offset-4 hover:text-accent-text-hover">
              전체 보기
            </Link>
          </span>
        }
        onClose={close}
        closeLabel="알림 닫기"
        closable={false}
      >
        {loading && !data ? <RowSkeleton rows={4} /> : null}
        {error && !data ? <Failed message={error} onRetry={reload} /> : null}
        {data && data.items.length === 0 ? <p className="py-6 text-body text-secondary">새 알림이 없어요</p> : null}
        {data && data.items.length > 0 ? (
          <NotificationList items={data.items.slice(0, 20)} unread={unread} onSettle={settle} onReload={reload} compact />
        ) : null}
      </Panel>
    </div>
  );
}
