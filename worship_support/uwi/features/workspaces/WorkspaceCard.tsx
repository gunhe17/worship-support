import Link from "next/link";

import { api, warm, type Space } from "@/lib/api";
import { cx } from "@/lib/cx";
import AdminBadge from "@/ui/AdminBadge";
import Icon from "@/ui/Icon";
import Skeleton from "@/ui/Skeleton";

const palettes = [
  [228, 268],
  [340, 268],
  [200, 236],
  [12, 338],
  [168, 206],
];

export function cover(id: string): React.CSSProperties {
  let value = 0;
  for (const char of id) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  const [a, b] = palettes[value % palettes.length];
  return { "--cover-a": a, "--cover-b": b } as React.CSSProperties;
}

export default function WorkspaceCard({ space, highlight }: { space: Space; highlight?: boolean }) {
  const manager = space.role === "MANAGER";
  const prepare = () => warm(api.workspace(space.id), api.documents(space.id));
  return (
    <Link
      href={`/space?id=${space.id}`}
      onPointerEnter={prepare}
      onFocus={prepare}
      style={cover(space.id)}
      className={cx(
        "ws-card cover night-scope press group relative flex h-full min-h-44 flex-col justify-between gap-6 overflow-hidden rounded-lg border border-line p-5 shadow-overlay transition-[translate,filter,border-color] duration-(--w-motion-micro) hover:-translate-y-0.5 hover:border-line-strong hover:brightness-110",
        highlight && "celebrate border-selected-border",
      )}
    >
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
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-canvas transition-[background-color,translate] duration-(--w-motion-micro) group-hover:translate-x-1 group-hover:bg-selected">
          <Icon name="arrowRight" size={18} className="text-ink" />
        </span>
      </span>
    </Link>
  );
}

export function WorkspaceCardSkeleton() {
  return (
    <div aria-hidden="true" className="ws-skeleton night-scope flex min-h-44 flex-col justify-between gap-6 rounded-lg border border-line p-5 shadow-overlay">
      <div className="flex flex-col gap-2.5">
        <Skeleton className="h-5 w-40  rounded-full!" />
        <Skeleton className="h-3.5 w-28  rounded-full!" />
      </div>
      <div className="flex items-center justify-between">
        <Skeleton className="h-3.5 w-20  rounded-full!" />
        <Skeleton className="size-8  rounded-full!" />
      </div>
    </div>
  );
}
