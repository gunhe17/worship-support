"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";
import Popover from "@/ui/Popover";

export default function CreateMenu({ workspaceId }: { workspaceId: string | null }) {
  const path = usePathname() ?? "/";
  const wrapper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path, workspaceId]);

  return (
    <div ref={wrapper} className="relative">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="create-menu"
        aria-label="새로 만들기"
        title="새로 만들기"
        onClick={() => setOpen((value) => !value)}
        className={cx(
          "press inline-flex min-h-control items-center gap-2 rounded-full px-3 text-body font-semibold text-ink transition-colors duration-(--w-motion-micro) hover:bg-selected",
          open && "bg-selected",
        )}
      >
        <Icon name="plus" size={20} />
        <span className="hidden md:inline">새로 만들기</span>
      </button>
      <Popover open={open} onClose={() => setOpen(false)} wrapper={wrapper} trigger={trigger} id="create-menu" label="새로 만들기" align="end" className="w-max">
        <ul className="py-2">
          <li>
            <Link href="/new-space" className="flex min-h-control items-center gap-3 px-4 text-body text-ink hover:bg-selected">
              <Icon name="spaces" size={20} className="text-secondary" />
              워크스페이스
            </Link>
          </li>
          {workspaceId ? (
            <li>
              <Link href={`/space/documents?id=${workspaceId}&new=1`} className="flex min-h-control items-center gap-3 px-4 text-body text-ink hover:bg-selected">
                <Icon name="doc" size={20} className="text-secondary" />
                이 워크스페이스에 문서
              </Link>
            </li>
          ) : null}
        </ul>
      </Popover>
    </div>
  );
}
