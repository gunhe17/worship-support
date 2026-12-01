"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import WorkspaceSwitcher from "@/features/shell/WorkspaceSwitcher";
import { api, warm, type SpaceDetail } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";
import Icon from "@/ui/Icon";
import Label, { CounterLabel } from "@/ui/Label";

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
    { href: `/space/documents?id=${id}`, icon: "doc", label: "문서", active: path === "/space/documents" },
    { href: null, icon: "blocks", label: "블록", active: false },
    { href: `/space/manage?id=${id}`, icon: "members", label: "구성원", count: detail?.member_count, active: path === "/space/manage" },
    { href: `/space/positions?id=${id}`, icon: "people", label: "직분", active: path === "/space/positions" },
    manager
      ? { href: `/space/settings?id=${id}`, icon: "settings", label: "설정", active: path === "/space/settings" || path === "/space/participation" }
      : { href: `/space/participation?id=${id}`, icon: "userCheck", label: "내 참여", active: path === "/space/participation" },
  ];

  return (
    <div className="mx-auto w-full max-w-page px-4 pt-4 lg:px-6 lg:pt-6">
      <div className="-mx-1 mb-3 w-fit max-w-full">
        <WorkspaceSwitcher id={id} />
      </div>
      <nav aria-label="워크스페이스 메뉴" className="-mx-1 border-b border-line">
        <ul className="grid grid-cols-5 gap-1 px-1 md:flex md:w-max">
          {tabs.map((tab) => (
            <li key={tab.label}>
              {tab.href ? (
                <Link
                  href={tab.href}
                  aria-current={tab.active ? "page" : undefined}
                  className={cx(
                    "relative flex min-h-control items-center justify-center gap-2 rounded-sm px-2 text-body whitespace-nowrap transition-colors duration-(--motion-duration-micro) hover:bg-transparent-hover md:justify-start md:px-3",
                    tab.active ? "font-semibold text-fg" : "text-fg",
                  )}
                >
                  <Icon name={tab.icon} size={18} className="hidden md:block" />
                  {tab.label}
                  {"count" in tab ? <CounterLabel className={tab.count === undefined ? "invisible" : undefined}>{tab.count ?? 0}</CounterLabel> : null}
                  <span aria-hidden="true" className={cx("absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-accent transition-opacity duration-(--motion-duration-micro)", tab.active ? "opacity-100" : "opacity-0")} />
                </Link>
              ) : (
                <span aria-disabled="true" title={`${tab.label} · 준비 중`} className="flex min-h-control cursor-default items-center justify-center gap-2 px-2 text-body whitespace-nowrap text-fg-disabled md:justify-start md:px-3">
                  <Icon name={tab.icon} size={18} className="hidden md:block" />
                  {tab.label}
                  <span className="hidden md:inline-flex">
                    <Label>준비 중</Label>
                  </span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
