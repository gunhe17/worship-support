"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { cover } from "@/features/workspaces/WorkspaceCard";
import { api, type Friends, type Person } from "@/lib/api";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import { Chip } from "@/ui/PeopleRows";
import Popup, { type Confirm } from "@/ui/Popup";
import Skeleton from "@/ui/Skeleton";
import { burst } from "@/ui/burst";
import { toast } from "@/ui/Toaster";

type Found =
  | { state: "friend" | "received" | "sent"; pairId: string; spaces: Array<{ id: string; name: string }> }
  | { state: "blocked" | "none" };

function find(friends: Friends, userId: string): Found {
  const friend = friends.friends.find((row) => row.user_id === userId);
  if (friend) return { state: "friend", pairId: friend.pair_id, spaces: friend.shared_spaces ?? [] };
  const received = friends.received.find((row) => row.user_id === userId);
  if (received) return { state: "received", pairId: received.pair_id, spaces: received.shared_spaces ?? [] };
  const sent = friends.sent.find((row) => row.user_id === userId);
  if (sent) return { state: "sent", pairId: sent.pair_id, spaces: sent.shared_spaces ?? [] };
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
  const [confirm, setConfirm] = useState<Confirm | null>(null);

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

  const name = shown?.name ?? "";

  const changed = () => {
    emit("friends");
    emit("notifications");
  };

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
      changed();
      onClose();
    } catch (failure) {
      toast(say(failure), "error");
    } finally {
      setBusy(false);
    }
  };

  const ask = (next: Confirm) => {
    onClose();
    setConfirm(next);
  };

  const request = () =>
    run(async () => {
      await api.requestFriend(shown!.id);
      toast(`${name}님에게 친구 요청을 보냈어요`);
    });

  const respond = (pairId: string, action: "accept" | "end", message: string) =>
    run(async () => {
      await api.respondFriend(pairId, action);
      toast(message);
      if (action === "accept") burst();
    });

  const end = (pairId: string) =>
    ask({
      title: `${name}님과 친구를 끊을까요?`,
      detail: "상대에게 알리지 않아요. 다시 친구가 되려면 새로 요청해야 해요",
      action: "친구 끊기",
      busyAction: "끊는 중",
      danger: true,
      run: async () => {
        await api.respondFriend(pairId, "end");
        toast("친구를 끊었어요");
        changed();
      },
    });

  const block = () =>
    ask({
      title: `${name}님을 차단할까요?`,
      detail: "친구가 끊기고, 서로 친구 요청과 워크스페이스 초대를 보낼 수 없어요. 상대에게 알리지 않아요",
      action: "차단",
      busyAction: "차단하는 중",
      danger: true,
      run: async () => {
        await api.block(shown!.id, "block");
        toast("차단했어요");
        changed();
      },
    });

  const unblock = () =>
    ask({
      title: `${name}님 차단을 풀까요?`,
      detail: "친구 관계는 되살아나지 않아요",
      action: "차단 풀기",
      busyAction: "푸는 중",
      run: async () => {
        await api.block(shown!.id, "unblock");
        toast("차단을 풀었어요");
        changed();
      },
    });

  const footer = !found ? undefined : found.state === "received" ? (
    <>
      <Button variant="secondary" disabled={busy} onClick={() => respond(found.pairId, "end", "친구 요청을 삭제했어요")}>
        삭제
      </Button>
      <Button variant="primary" busy={busy} busyLabel="수락하는 중" onClick={() => respond(found.pairId, "accept", `${name}님과 친구가 되었어요`)}>
        수락
      </Button>
    </>
  ) : found.state === "sent" ? (
    <Button variant="secondary" busy={busy} busyLabel="취소하는 중" onClick={() => respond(found.pairId, "end", "친구 요청을 취소했어요")}>
      요청 취소
    </Button>
  ) : found.state === "blocked" ? (
    <Button variant="secondary" onClick={unblock}>
      차단 풀기
    </Button>
  ) : found.state === "none" ? (
    <Button variant="primary" busy={busy} busyLabel="보내는 중" onClick={request}>
      <Icon name="userPlus" size={18} />
      친구 요청 보내기
    </Button>
  ) : undefined;

  return (
    <>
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
            {found && "spaces" in found ? (
              <section aria-labelledby="person-spaces">
                <h3 id="person-spaces" className="mb-2 text-label text-ink">
                  함께 있는 워크스페이스 <span className="text-secondary">{found.spaces.length}</span>
                </h3>
                {found.spaces.length === 0 ? <p className="text-body text-secondary">함께 있는 워크스페이스가 없어요</p> : null}
                {found.spaces.length > 0 ? (
                  <ul className="flex flex-col gap-2">
                    {found.spaces.map((space) => (
                      <li key={space.id}>
                        <Link
                          href={`/space?id=${space.id}`}
                          onClick={onClose}
                          className="press group flex min-h-row items-center gap-3 rounded-md border border-line bg-surface px-3 py-2 shadow-soft transition-[border-color,box-shadow] duration-(--w-motion-micro) hover:border-selected-border hover:shadow-overlay"
                        >
                          <span aria-hidden="true" className="cover size-9 shrink-0 rounded-sm" style={cover(space.id)} />
                          <span className="min-w-0 flex-1 truncate text-body-strong text-ink">{space.name}</span>
                          <Icon name="arrowRight" size={18} className="shrink-0 text-muted transition-transform duration-(--w-motion-micro) group-hover:translate-x-1 group-hover:text-ink" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}
            {found?.state === "friend" ? (
              <div className="flex flex-wrap gap-1 border-t border-line pt-4">
                <Button variant="dangerQuiet" size="compact" onClick={() => end(found.pairId)} className="-ml-3">
                  친구 끊기
                </Button>
                <Button variant="dangerQuiet" size="compact" onClick={block}>
                  차단하기
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
