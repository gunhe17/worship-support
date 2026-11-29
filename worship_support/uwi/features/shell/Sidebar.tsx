"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import NavItem from "@/features/shell/NavItem";
import { api } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";
import IconButton from "@/ui/IconButton";

export default function Sidebar({
  collapsed,
  onToggle,
  onClose,
}: {
  collapsed: boolean;
  onToggle?: () => void;
  onClose?: () => void;
}) {
  const path = usePathname() ?? "/";
  const [requests, setRequests] = useState(0);
  const workspaceList = ["/workspaces", "/invitations", "/new-space", "/join"].some((prefix) => path.startsWith(prefix));

  useEffect(() => {
    const load = () =>
      api
        .friends()
        .then((friends) => setRequests(friends.received.length))
        .catch(() => setRequests(0));
    load();
    const off = on("friends", load);
    const offFresh = on("fresh", load);
    return () => {
      off();
      offFresh();
    };
  }, []);

  return (
    <div className="sidebar-scope flex h-full w-full flex-col overflow-y-auto">
      <div className={cx("flex h-header shrink-0 items-center", collapsed ? "justify-center" : "justify-between pr-2 pl-5")}>
        {collapsed ? null : (
          <Link href="/" className="press rounded-xs text-title-small font-semibold tracking-tight text-fg">
            Worship
          </Link>
        )}
        {onClose ? (
          <IconButton icon="close" label="메뉴 닫기" onClick={onClose} />
        ) : (
          <IconButton icon="sidebar" label={collapsed ? "사이드바 펼치기" : "사이드바 접기"} expanded={!collapsed} onClick={onToggle} />
        )}
      </div>

      <nav aria-label="주요 메뉴" className="px-3 pt-2">
        {collapsed ? null : <p className="mb-1 px-3 text-caption font-semibold tracking-wide text-fg-muted">메뉴</p>}
        <ul className="flex flex-col gap-0.5">
          <NavItem href="/" icon="home" label="Home" active={path === "/"} collapsed={collapsed} />
          <NavItem href="/workspaces" icon="spaces" label="Workspace" active={workspaceList} collapsed={collapsed} />
          <NavItem
            href="/friends"
            icon="people"
            label="친구"
            count={requests}
            active={path.startsWith("/friends") || path.startsWith("/friend-link")}
            collapsed={collapsed}
          />
          <NavItem href="/agent" icon="sparkle" label="AI Agent" active={path.startsWith("/agent")} collapsed={collapsed} />
        </ul>
      </nav>


    </div>
  );
}
