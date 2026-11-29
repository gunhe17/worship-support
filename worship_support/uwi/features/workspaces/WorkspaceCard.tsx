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
      className={cx(
        "ws-card press group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-canvas transition-[translate,border-color] duration-(--motion-duration-micro) hover:-translate-y-0.5 hover:border-line-emphasis",
        highlight && "celebrate border-line-accent",
      )}
    >
      <span aria-hidden="true" className="cover block h-17 shrink-0" style={cover(space.id)} />
      <span className="flex flex-1 flex-col justify-between gap-6 p-5">
        <span className="block min-w-0">
          <span className="flex min-w-0 items-center gap-2">
            <span className="truncate text-title-small text-fg">{space.name}</span>
            {manager ? <AdminBadge /> : null}
          </span>
          <span className="mt-1 block truncate text-body text-fg-muted">
            {manager ? "내가 관리하는 워크스페이스" : `관리자 ${space.manager?.name ?? ""}`}
          </span>
        </span>
        <span className="flex items-center justify-between gap-3 text-body text-fg-muted">
          <span className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <Icon name="members" size={16} />
              구성원 {space.member_count}명
            </span>
            {manager && space.waiting_invites > 0 ? <span className="text-fg-accent">초대 {space.waiting_invites}건 대기</span> : null}
          </span>
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-neutral-muted transition-[background-color,translate] duration-(--motion-duration-micro) group-hover:translate-x-1 group-hover:bg-accent-muted">
            <Icon name="arrowRight" size={18} className="text-fg" />
          </span>
        </span>
      </span>
    </Link>
  );
}

export function WorkspaceCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col overflow-hidden rounded-lg border border-line bg-canvas">
      <Skeleton className="h-17 rounded-none!" />
      <div className="flex flex-col justify-between gap-6 p-5">
        <div className="flex flex-col gap-2.5">
          <Skeleton className="h-5 w-40  rounded-full!" />
          <Skeleton className="h-3.5 w-28  rounded-full!" />
        </div>
        <div className="flex items-center justify-between">
          <Skeleton className="h-3.5 w-20  rounded-full!" />
          <Skeleton className="size-8  rounded-full!" />
        </div>
      </div>
    </div>
  );
}
