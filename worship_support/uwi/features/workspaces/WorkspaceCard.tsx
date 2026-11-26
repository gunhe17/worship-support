import Link from "next/link";

import type { Space } from "@/lib/api";
import { cx } from "@/lib/cx";
import AdminBadge from "@/ui/AdminBadge";
import Icon from "@/ui/Icon";

const shifts = [-28, -14, 0, 14, 28];

function shift(id: string): number {
  let value = 0;
  for (const char of id) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return shifts[value % shifts.length];
}

export function cover(id: string): React.CSSProperties {
  const hue = `calc(var(--w-brand-h) + ${shift(id)})`;
  return {
    backgroundImage: `radial-gradient(120% 140% at 100% 0%, hsl(calc(${hue} + 24) var(--w-cover-s) calc(var(--w-cover-l) + 6%) / 0.8), transparent 60%), linear-gradient(120deg, hsl(${hue} var(--w-cover-s) var(--w-cover-l)), hsl(calc(${hue} - 22) var(--w-cover-s) calc(var(--w-cover-l) - 6%)))`,
  };
}

export default function WorkspaceCard({ space, highlight }: { space: Space; highlight?: boolean }) {
  const manager = space.role === "MANAGER";
  return (
    <Link
      href={`/space?id=${space.id}`}
      className={cx(
        "press group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-wash shadow-soft transition-[border-color,box-shadow,translate] duration-(--w-motion-micro) hover:-translate-y-0.5 hover:border-selected-border hover:shadow-overlay",
        highlight && "celebrate border-selected-border",
      )}
    >
      <span
        aria-hidden="true"
        className="relative block h-20 shrink-0"
        style={cover(space.id)}
      />
      <span className="flex flex-1 flex-col justify-between gap-5 p-5">
        <span className="block min-w-0">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-section text-ink">{space.name}</span>
            {manager ? <AdminBadge /> : null}
          </span>
          <span className="mt-1 block truncate text-label font-normal text-secondary">
            {manager ? "내가 관리하는 워크스페이스" : `관리자 ${space.manager?.name ?? ""}`}
          </span>
        </span>
        <span className="flex items-center justify-between gap-3 text-label font-normal text-secondary">
          <span className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Icon name="members" size={16} />
              구성원 {space.member_count}명
            </span>
            {manager && space.waiting_invites > 0 ? <span className="text-accent-text">초대 {space.waiting_invites}건 대기</span> : null}
          </span>
          <Icon name="arrowRight" size={20} className="shrink-0 text-muted transition-transform duration-(--w-motion-micro) group-hover:translate-x-1 group-hover:text-ink" />
        </span>
      </span>
    </Link>
  );
}
