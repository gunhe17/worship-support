import Link from "next/link";

import type { Friendship } from "@/lib/api";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";

export default function FriendDetail({
  friend,
  onEnd,
  onBlock,
}: {
  friend: Friendship;
  onEnd: (friend: Friendship) => void;
  onBlock: (friend: Friendship) => void;
}) {
  const spaces = friend.shared_spaces ?? [];
  return (
    <div className="flex flex-col gap-8">
      {friend.person?.email ? (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-body">
          <dt className="text-secondary">이메일</dt>
          <dd className="min-w-0 break-all text-ink">{friend.person.email}</dd>
        </dl>
      ) : null}
      <section aria-labelledby={`shared-${friend.pair_id}`}>
        <h3 id={`shared-${friend.pair_id}`} className="mb-2 text-label text-ink">
          함께 있는 워크스페이스 {spaces.length}
        </h3>
        {spaces.length === 0 ? <p className="text-body text-secondary">함께 있는 워크스페이스가 없어요</p> : null}
        {spaces.length > 0 ? (
          <ul className="overflow-hidden rounded-md border border-line divide-y divide-line">
            {spaces.map((space) => (
              <li key={space.id}>
                <Link href={`/space?id=${space.id}`} className="flex min-h-control items-center gap-3 px-4 py-2 text-body text-ink transition-colors duration-(--w-motion-micro) hover:bg-selected">
                  <span className="min-w-0 flex-1 truncate">{space.name}</span>
                  <Icon name="chevronRight" size={20} className="shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
      <div className="flex flex-col items-start gap-1 border-t border-line pt-6">
        <Button variant="dangerQuiet" onClick={() => onEnd(friend)} className="-ml-4">
          친구 끊기
        </Button>
        <Button variant="dangerQuiet" onClick={() => onBlock(friend)} className="-ml-4">
          차단하기
        </Button>
      </div>
    </div>
  );
}
