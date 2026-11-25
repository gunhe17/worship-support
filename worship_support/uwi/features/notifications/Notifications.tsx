"use client";

import { useEffect, useRef, useState } from "react";

import NotificationList from "@/features/notifications/NotificationList";
import { api, type Notice, type Notices } from "@/lib/api";
import { emit } from "@/lib/events";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import { RowSkeleton } from "@/ui/Skeleton";
import { Empty, Failed } from "@/ui/State";
import useLoad from "@/ui/useLoad";

export default function Notifications() {
  const { data, error, loading, reload, setData } = useLoad<Notices>(() => api.notifications());
  const [unread, setUnread] = useState<Set<string>>(new Set());
  const marked = useRef(false);

  useEffect(() => {
    if (!data || marked.current) return;
    marked.current = true;
    setUnread(new Set(data.items.filter((item) => !item.read).map((item) => item.id)));
    if (data.unread > 0) {
      api
        .readNotifications()
        .then(() => emit("notifications"))
        .catch(() => undefined);
    }
  }, [data]);

  const settle = (id: string, state: Notice["action_state"]) =>
    setData((current) => (current ? { ...current, items: current.items.map((item) => (item.id === id ? { ...item, action_state: state } : item)) } : current));

  return (
    <Page>
      <PageHeader title="알림" description={data && unread.size > 0 ? `새 알림 ${unread.size > 99 ? "99+" : unread.size}개를 모두 읽음으로 표시했어요` : undefined} />
      <div className="max-w-form">
        {loading && !data ? <RowSkeleton rows={5} /> : null}
        {error && !data ? <Failed message={error} onRetry={reload} /> : null}
        {data && data.items.length === 0 ? <Empty text="새 알림이 없어요" /> : null}
        {data && data.items.length > 0 ? (
          <div className="enter-fade">
            <NotificationList items={data.items} unread={unread} onSettle={settle} onReload={reload} />
            <p className="mt-6 text-caption text-secondary">알림은 90일 동안 보관돼요</p>
          </div>
        ) : null}
      </div>
    </Page>
  );
}
