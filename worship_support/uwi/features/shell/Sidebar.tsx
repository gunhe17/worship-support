"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import NavItem from "@/features/shell/NavItem";
import { useShell } from "@/features/shell/ShellContext";
import WorkspaceSwitcher from "@/features/shell/WorkspaceSwitcher";
import { api, type SpaceDetail } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";
import { workspaceRoute } from "@/lib/route";
import Avatar from "@/ui/Avatar";
import Icon from "@/ui/Icon";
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
  const { me } = useShell();
  const [requests, setRequests] = useState(0);
  const workspaceList = ["/workspaces", "/invitations", "/new-space", "/join"].some((prefix) => path.startsWith(prefix));

  useEffect(() => {
    const load = () =>
      api
        .friends()
        .then((friends) => setRequests(friends.received.length))
        .catch(() => setRequests(0));
    load();
    return on("friends", load);
  }, []);

  return (
    <div className="sidebar-scope flex h-full w-full flex-col overflow-y-auto">
      <div className={cx("flex h-header shrink-0 items-center", collapsed ? "justify-center" : "justify-between pr-2 pl-5")}>
        {collapsed ? null : (
          <Link href="/" className="press rounded-xs text-section font-bold tracking-tight text-ink">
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
        {collapsed ? null : <p className="mb-1 px-3 text-caption font-semibold tracking-wide text-muted">메뉴</p>}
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

      <Suspense fallback={null}>
        <WorkspaceNav collapsed={collapsed} />
      </Suspense>

      <div className="mt-auto p-3">
        <Link
          href="/me"
          aria-current={path.startsWith("/me") ? "page" : undefined}
          title={collapsed ? "내 계정" : undefined}
          className={cx(
            "press flex min-h-control items-center gap-3 rounded-sm py-2 transition-colors duration-(--w-motion-micro) hover:bg-selected",
            collapsed ? "justify-center" : "px-2",
            path.startsWith("/me") && "bg-selected",
          )}
        >
          {me ? (
            <Avatar size={36} />
          ) : (
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-canvas text-secondary">
              <Icon name="person" size={20} />
            </span>
          )}
          <span className={cx("min-w-0 flex-1", collapsed && "sr-only")}>
            <span className="block truncate text-body-strong text-ink">{me?.name ?? "내 계정"}</span>
            <span className="block truncate text-caption text-muted">{me?.email ?? "내 계정"}</span>
          </span>
          {collapsed ? null : <Icon name="chevronRight" size={16} className="shrink-0 text-muted" />}
        </Link>
      </div>
    </div>
  );
}

function WorkspaceNav({ collapsed }: { collapsed: boolean }) {
  const path = usePathname() ?? "/";
  const id = useSearchParams().get("id");
  const inside = workspaceRoute(path) && Boolean(id);
  const [detail, setDetail] = useState<SpaceDetail | null>(null);

  const load = useCallback(() => {
    if (!inside || !id) {
      setDetail(null);
      return;
    }
    api
      .workspace(id)
      .then(setDetail)
      .catch(() => setDetail(null));
  }, [inside, id]);

  useEffect(() => {
    setDetail((current) => (current && current.id === id ? current : null));
    load();
    return on("workspaces", load);
  }, [id, load]);

  if (!inside || !id || !detail || detail.id !== id) return null;
  const manager = detail.role === "MANAGER";
  return (
    <nav aria-label="워크스페이스 메뉴" className="mx-3 mt-5 border-t border-line pt-4">
      {collapsed ? null : (
        <div className="mb-2 -mx-1">
          <WorkspaceSwitcher id={id} />
        </div>
      )}
      <ul className="flex flex-col gap-0.5">
        <NavItem href={`/space?id=${id}`} icon="banner" label="워크스페이스" active={path === "/space"} collapsed={collapsed} />
        <NavItem href={`/space/documents?id=${id}`} icon="doc" label="문서" active={path === "/space/documents"} collapsed={collapsed} />
        <NavItem icon="blocks" label="블록" collapsed={collapsed} disabled />
        <NavItem href={`/space/manage?id=${id}`} icon="members" label="구성원" count={detail.member_count} quiet active={path === "/space/manage"} collapsed={collapsed} />
        {manager ? (
          <NavItem
            href={`/space/settings?id=${id}`}
            icon="settings"
            label="설정"
            active={path === "/space/settings" || path === "/space/participation"}
            collapsed={collapsed}
          />
        ) : (
          <NavItem href={`/space/participation?id=${id}`} icon="userCheck" label="내 참여" active={path === "/space/participation"} collapsed={collapsed} />
        )}
      </ul>
    </nav>
  );
}
