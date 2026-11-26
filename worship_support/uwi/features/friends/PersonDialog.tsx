"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { api, type Friends, type Person } from "@/lib/api";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import { Chip } from "@/ui/PeopleRows";
import Skeleton from "@/ui/Skeleton";
import { toast } from "@/ui/Toaster";

type Found =
  | { state: "friend" | "received" | "sent"; pairId: string; spaces: Array<{ id: string; name: string }> }
  | { state: "blocked" | "none" };

function find(friends: Friends, userId: string): Found {
  const friend = friends.friends.find((row) => row.user_id === userId);
  if (friend) return { state: "friend", pairId: friend.pair_id, spaces: friend.shared_spaces ?? [] };
  const received = friends.received.find((row) => row.user_id === userId);
  if (received) return { state: "received", pairId: received.pair_id, spaces: [] };
  const sent = friends.sent.find((row) => row.user_id === userId);
  if (sent) return { state: "sent", pairId: sent.pair_id, spaces: [] };
  if (friends.blocked.some((row) => row.user_id === userId)) return { state: "blocked" };
  return { state: "none" };
}

const chips = {
  friend: <Chip tone="success">친구</Chip>,
  received: <Chip tone="accent">요청 받음</Chip>,
  sent: <Chip tone="warning">수락 대기</Chip>,
  blocked: <Chip>차단함</Chip>,
  none: null,
};

export default function PersonDialog({ person, onClose }: { person: Person | null; onClose: () => void }) {
  const [shown, setShown] = useState<Person | null>(person);
  const [found, setFound] = useState<Found | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  useEffect(() => {
    if (!person) return;
    setShown(person);
    setFound(null);
    setFailed(false);
    let live = true;
    api
      .friends()
      .then((friends) => live && setFound(find(friends, person.id)))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [person]);

  const request = async () => {
    if (!shown) return;
    setBusy(true);
    try {
      await api.requestFriend(shown.id);
      emit("friends");
      toast(`${shown.name}님에게 친구 요청을 보냈어요`);
      setFound({ state: "sent", pairId: "", spaces: [] });
    } catch (failure) {
      toast(say(failure), "error");
    } finally {
      setBusy(false);
    }
  };

  const footer =
    found?.state === "friend" ? (
      <Button variant="secondary" onClick={() => go(`/friends?friend=${found.pairId}`)}>
        친구 상세로 가기
        <Icon name="arrowRight" size={18} />
      </Button>
    ) : found?.state === "received" ? (
      <Button variant="secondary" onClick={() => go("/friends")}>
        받은 친구 요청으로 가기
        <Icon name="arrowRight" size={18} />
      </Button>
    ) : found?.state === "none" ? (
      <Button variant="primary" busy={busy} busyLabel="보내는 중" onClick={request}>
        <Icon name="userPlus" size={18} />
        친구 요청 보내기
      </Button>
    ) : undefined;

  return (
    <Dialog open={person !== null} onClose={onClose} title="프로필" closeLabel="프로필 닫기" footer={footer}>
      {shown ? (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Avatar size={64} />
            <div className="min-w-0 flex-1">
              <p className="flex min-w-0 items-center gap-2">
                <span className="truncate text-section text-ink">{shown.name}</span>
                {found ? chips[found.state] : null}
              </p>
              {shown.email ? <p className="mt-0.5 truncate text-body text-secondary">{shown.email}</p> : null}
            </div>
          </div>
          {!found && !failed ? <Skeleton className="h-5 w-40" /> : null}
          {failed ? <p className="text-body text-secondary">관계 정보를 불러오지 못했어요</p> : null}
          {found?.state === "friend" ? (
            <section aria-label="함께 있는 워크스페이스">
              <h3 className="mb-2 text-label text-ink">함께 있는 워크스페이스 {found.spaces.length}</h3>
              {found.spaces.length === 0 ? <p className="text-body text-secondary">함께 있는 워크스페이스가 없어요</p> : null}
              {found.spaces.length > 0 ? (
                <ul className="overflow-hidden rounded-md border border-line divide-y divide-line">
                  {found.spaces.map((space) => (
                    <li key={space.id}>
                      <Link
                        href={`/space?id=${space.id}`}
                        onClick={onClose}
                        className="flex min-h-control items-center gap-3 px-4 py-2 text-body text-ink transition-colors duration-(--w-motion-micro) hover:bg-selected"
                      >
                        <span className="min-w-0 flex-1 truncate">{space.name}</span>
                        <Icon name="chevronRight" size={20} className="shrink-0 text-muted" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}
        </div>
      ) : null}
    </Dialog>
  );
}
