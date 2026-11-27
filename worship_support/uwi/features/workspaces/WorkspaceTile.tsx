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
        "press group flex h-full items-center gap-3.5 rounded-md border border-line bg-canvas p-3 pr-4 shadow-resting transition-[border-color,box-shadow] duration-(--motion-duration-micro) hover:border-line-accent hover:shadow-floating",
        highlight && "celebrate border-line-accent",
      )}
    >
      <span aria-hidden="true" className="cover size-12 shrink-0 rounded-sm" style={cover(space.id)} />
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-body-strong text-fg">{space.name}</span>
          {manager ? <AdminBadge /> : null}
        </span>
        <span className="block truncate text-body text-fg-muted">
          {manager ? "내가 관리" : `관리자 ${space.manager?.name ?? ""}`} · 구성원 {space.member_count}명
        </span>
      </span>
      <Icon name="arrowRight" size={18} className="shrink-0 text-fg-muted transition-transform duration-(--motion-duration-micro) group-hover:translate-x-1 group-hover:text-fg" />
    </Link>
  );
}
