"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useShell } from "@/features/shell/ShellContext";
import { api, type Space, type SpaceDetail } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";
import AdminBadge from "@/ui/AdminBadge";
import Icon from "@/ui/Icon";
import Popover from "@/ui/Popover";
import Skeleton from "@/ui/Skeleton";

export default function WorkspaceSwitcher({ id }: { id: string }) {
  const path = usePathname() ?? "/";
  const { openCode } = useShell();
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<SpaceDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [spaces, setSpaces] = useState<Space[] | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .workspace(id)
        .then((found) => {
          if (!alive) return;
          setCurrent(found);
          setFailed(false);
        })
        .catch(() => {
          if (!alive) return;
          setCurrent(null);
          setFailed(true);
        });
    void load();
    const off = on("workspaces", load);
    const offFresh = on("fresh", load);
    return () => {
      alive = false;
      off();
      offFresh();
    };
  }, [id]);

  useEffect(() => setOpen(false), [path, id]);

  useEffect(() => {
    if (!open) return;
    api
      .workspaces()
      .then((found) => setSpaces(found.spaces))
      .catch(() => setSpaces([]));
  }, [open]);

  if (failed) return <span className="min-w-0 flex-1" />;
  return (
    <div ref={wrapper} className="relative min-w-0">
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="workspace-switcher"
        onClick={() => setOpen((value) => !value)}
        className="press flex min-h-control max-w-full min-w-0 items-center gap-2 rounded-control px-3 text-left transition-colors duration-(--motion-duration-micro) hover:bg-transparent-hover"
      >
        <Icon name="banner" size={20} className="shrink-0 text-fg-muted" />
        {current ? <span className="truncate text-body-strong text-fg">{current.name}</span> : <Skeleton className="h-4 w-32" />}
        <span className="sr-only">워크스페이스 바꾸기</span>
        <Icon name="chevronDown" size={20} className={cx("shrink-0 text-fg-muted transition-transform duration-(--motion-duration-micro)", open && "rotate-180")} />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} wrapper={wrapper} trigger={trigger} id="workspace-switcher" label="워크스페이스 바꾸기" className="w-panel max-w-[calc(100vw-calc(var(--spacing)*8))]">
        <p id="workspace-switcher-mine" className="px-4 pt-3 pb-2 text-caption text-fg-muted">
          내 워크스페이스
        </p>
        <ul role="group" aria-labelledby="workspace-switcher-mine" className="max-h-[50dvh] overflow-y-auto pb-2">
          {spaces === null ? (
            <li role="none" className="px-4 py-3">
              <Skeleton className="h-4 w-40" />
            </li>
          ) : (
            spaces.map((space) => (
              <li key={space.id} role="none">
                <Link
                  role="menuitem"
                  href={`/space?id=${space.id}`}
                  aria-current={space.id === id ? "page" : undefined}
                  className={cx(
                    "flex min-h-control items-center gap-3 px-4 py-2 transition-colors duration-(--motion-duration-micro) hover:bg-transparent-hover",
                    space.id === id && "bg-accent-muted",
                  )}
                >
                  <span className="flex min-w-0 flex-1 items-center gap-2">
                    <span className={cx("truncate text-body", space.id === id ? "font-semibold text-fg" : "text-fg")}>{space.name}</span>
                    {space.role === "MANAGER" ? <AdminBadge /> : null}
                  </span>
                  {space.id === id ? <Icon name="check" size={20} className="shrink-0 text-fg-accent" /> : null}
                </Link>
              </li>
            ))
          )}
        </ul>
        <div role="group" className="flex flex-col border-t border-line py-2">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              openCode();
            }}
            className="flex min-h-control items-center gap-3 px-4 text-left text-body text-fg hover:bg-transparent-hover"
          >
            <Icon name="mail" size={20} className="text-fg-muted" />
            초대 코드로 참여
          </button>
          <Link role="menuitem" href="/workspaces" className="flex min-h-control items-center gap-3 px-4 text-body text-fg hover:bg-transparent-hover">
            <Icon name="spaces" size={20} className="text-fg-muted" />
            전체 워크스페이스
          </Link>
        </div>
      </Popover>
    </div>
  );
}
