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
    return () => {
      alive = false;
      off();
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
        aria-expanded={open}
        aria-controls="workspace-switcher"
        onClick={() => setOpen((value) => !value)}
        className="press flex min-h-control max-w-full min-w-0 items-center gap-2 rounded-full px-3 text-left transition-colors duration-(--w-motion-micro) hover:bg-selected"
      >
        <Icon name="banner" size={20} className="shrink-0 text-secondary" />
        {current ? <span className="truncate text-body-strong text-ink">{current.name}</span> : <Skeleton className="h-4 w-32" />}
        <span className="sr-only">워크스페이스 바꾸기</span>
        <Icon name="chevronDown" size={20} className={cx("shrink-0 text-secondary transition-transform duration-(--w-motion-micro)", open && "rotate-180")} />
      </button>
      <Popover open={open} onClose={() => setOpen(false)} wrapper={wrapper} trigger={trigger} id="workspace-switcher" label="워크스페이스 바꾸기" className="w-panel max-w-[calc(100vw-var(--w-space-s8))]">
        <p className="px-4 pt-3 pb-2 text-caption text-secondary">내 워크스페이스</p>
        <ul className="max-h-[50dvh] overflow-y-auto pb-2">
          {spaces === null ? (
            <li className="px-4 py-3">
              <Skeleton className="h-4 w-40" />
            </li>
          ) : (
            spaces.map((space) => (
              <li key={space.id}>
                <Link
                  href={`/space?id=${space.id}`}
                  aria-current={space.id === id ? "page" : undefined}
                  className={cx(
                    "flex min-h-control items-center gap-3 px-4 py-2 transition-colors duration-(--w-motion-micro) hover:bg-selected",
                    space.id === id && "bg-selected",
                  )}
                >
                  <span className="flex min-w-0 flex-1 items-center gap-2">
                    <span className={cx("truncate text-body", space.id === id ? "font-semibold text-ink" : "text-ink")}>{space.name}</span>
                    {space.role === "MANAGER" ? <AdminBadge /> : null}
                  </span>
                  {space.id === id ? <Icon name="check" size={20} className="shrink-0 text-accent-text" /> : null}
                </Link>
              </li>
            ))
          )}
        </ul>
        <div className="flex flex-col border-t border-line py-2">
          <Link href="/new-space" className="flex min-h-control items-center gap-3 px-4 text-body text-ink hover:bg-selected">
            <Icon name="plus" size={20} className="text-secondary" />새 워크스페이스
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              openCode();
            }}
            className="flex min-h-control items-center gap-3 px-4 text-left text-body text-ink hover:bg-selected"
          >
            <Icon name="mail" size={20} className="text-secondary" />
            초대 코드로 참여
          </button>
          <Link href="/workspaces" className="flex min-h-control items-center gap-3 px-4 text-body text-ink hover:bg-selected">
            <Icon name="spaces" size={20} className="text-secondary" />
            전체 워크스페이스
          </Link>
        </div>
      </Popover>
    </div>
  );
}
