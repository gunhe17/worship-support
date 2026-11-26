import Link from "next/link";

import { cover } from "@/features/workspaces/WorkspaceCard";
import type { Space } from "@/lib/api";
import { cx } from "@/lib/cx";
import AdminBadge from "@/ui/AdminBadge";
import Icon from "@/ui/Icon";

export default function WorkspaceTile({ space, highlight }: { space: Space; highlight?: boolean }) {
  const manager = space.role === "MANAGER";
  return (
    <Link
      href={`/space?id=${space.id}`}
      className={cx(
        "press group flex h-full items-center gap-3.5 rounded-md border border-line bg-surface p-3 pr-4 shadow-soft transition-[border-color,box-shadow] duration-(--w-motion-micro) hover:border-selected-border hover:shadow-overlay",
        highlight && "celebrate border-selected-border",
      )}
    >
      <span aria-hidden="true" className="cover cover-sheen relative size-12 shrink-0 rounded-sm" style={cover(space.id)} />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-body-strong text-ink">{space.name}</span>
          {manager ? <AdminBadge /> : null}
        </span>
        <span className="block truncate text-label font-normal text-secondary">
          {manager ? "내가 관리" : `관리자 ${space.manager?.name ?? ""}`} · 구성원 {space.member_count}명
        </span>
      </span>
      <Icon name="arrowRight" size={18} className="shrink-0 text-muted transition-transform duration-(--w-motion-micro) group-hover:translate-x-1 group-hover:text-ink" />
    </Link>
  );
}
