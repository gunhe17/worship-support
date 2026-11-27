"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import WorkspaceSwitcher from "@/features/shell/WorkspaceSwitcher";
import { api, warm, type SpaceDetail } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";
import Icon from "@/ui/Icon";

export default function WorkspaceTabs() {
  const path = usePathname() ?? "/space";
  const id = useSearchParams().get("id");
  const [detail, setDetail] = useState<SpaceDetail | null>(null);

  const load = useCallback(() => {
    if (!id) return;
    api
      .workspace(id)
      .then((found) => {
        setDetail(found);
        warm(api.members(id), api.documents(id));
        if (found.role === "MANAGER") warm(api.invites(id), api.groups(id));
      })
      .catch(() => setDetail(null));
  }, [id]);

  useEffect(() => {
    setDetail((current) => (current && current.id === id ? current : null));
    load();
    const off = on("workspaces", load);
    const offFresh = on("fresh", load);
    return () => {
      off();
      offFresh();
    };
  }, [id, load]);

  if (!id) return null;
  const manager = detail?.role === "MANAGER";
  const tabs = [
    { href: `/space?id=${id}`, icon: "banner", label: "홈", active: path === "/space" },
    { href: `/space/documents?id=${id}`, icon: "doc", label: "문서", active: path === "/space/documents" },
    { href: null, icon: "blocks", label: "블록", active: false },
    { href: `/space/manage?id=${id}`, icon: "members", label: "구성원", count: detail?.member_count, active: path === "/space/manage" },
    manager
      ? { href: `/space/settings?id=${id}`, icon: "settings", label: "설정", active: path === "/space/settings" || path === "/space/participation" }
      : { href: `/space/participation?id=${id}`, icon: "userCheck", label: "내 참여", active: path === "/space/participation" },
  ];

  return (
    <div className="mx-auto w-full max-w-page px-4 pt-4 md:px-6 lg:px-10">
      <div className="-mx-1 mb-3 w-fit max-w-full">
        <WorkspaceSwitcher id={id} />
      </div>
      <nav aria-label="워크스페이스 메뉴" className="-mx-1 overflow-x-auto border-b border-line">
        <ul className="flex w-max gap-1 px-1">
          {tabs.map((tab) => (
            <li key={tab.label}>
              {tab.href ? (
                <Link
                  href={tab.href}
                  aria-current={tab.active ? "page" : undefined}
                  className={cx(
                    "press relative flex min-h-control items-center gap-2 px-3 text-body transition-colors duration-(--motion-duration-micro)",
                    tab.active ? "font-semibold text-fg" : "font-medium text-fg-muted hover:text-fg",
                  )}
                >
                  <Icon name={tab.icon} size={18} />
                  {tab.label}
                  {"count" in tab && tab.count !== undefined ? <span className="rounded-full bg-neutral-muted px-1.5 text-caption font-semibold text-fg-muted tabular-nums">{tab.count}</span> : null}
                  <span aria-hidden="true" className={cx("absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent transition-opacity duration-(--motion-duration-micro)", tab.active ? "opacity-100" : "opacity-0")} />
                </Link>
              ) : (
                <span aria-disabled="true" className="flex min-h-control cursor-default items-center gap-2 px-3 text-body font-medium text-fg-muted">
                  <Icon name={tab.icon} size={18} />
                  {tab.label}
                  <span className="rounded-full border border-line px-2 text-caption">준비 중</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
