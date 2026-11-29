"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { cover } from "@/features/workspaces/WorkspaceCard";
import { api, type Friends, type Member, type Person } from "@/lib/api";
import { emit } from "@/lib/events";
import { day } from "@/lib/time";
import AdminBadge from "@/ui/AdminBadge";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import Label from "@/ui/Label";
import Popup, { type Confirm } from "@/ui/Popup";
import Skeleton from "@/ui/Skeleton";
import { burst } from "@/ui/burst";
import { ask as askText, done } from "@/features/friends/confirmText";
import { flash } from "@/lib/flash";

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
  friend: <Label tone="success">친구</Label>,
  received: <Label tone="accent">요청 받음</Label>,
  sent: <Label tone="attention">수락 대기</Label>,
  blocked: <Label>차단함</Label>,
  none: null,
};

export type MemberContext = {
  role: Member["role"];
  joinedAt: string | null;
  me: boolean;
  participationHref?: string;
  onRemove?: () => void;
};

export default function PersonDialog({ person, member, onClose }: { person: Person | null; member?: MemberContext | null; onClose: () => void }) {
  const [shown, setShown] = useState<Person | null>(person);
  const [found, setFound] = useState<Found | null>(null);
  const [failed, setFailed] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  const [context, setContext] = useState<MemberContext | null>(member ?? null);

  useEffect(() => {
    if (!person) return;
    setShown(person);
    setContext(member ?? null);
    setFound(null);
    setFailed(false);
    if (member?.me) return;
    let live = true;
    api
      .friends()
      .then((friends) => live && setFound(find(friends, person.id)))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [person, member]);

  const name = shown?.name ?? "";

  const changed = () => {
    emit("friends");
    emit("notifications");
  };

  const ask = (next: Confirm) => {
    onClose();
    setConfirm(next);
  };

  const request = () =>
    ask({
      ...askText.send(name),
      run: async () => {
        await api.requestFriend(shown!.id);
        flash(done.send(name));
        changed();
      },
    });

  const respond = (pairId: string, kind: "accept" | "delete" | "cancel") =>
    ask({
      ...askText[kind](name),
      run: async () => {
        await api.respondFriend(pairId, kind === "accept" ? "accept" : "end");
        flash(done[kind](name));
        if (kind === "accept") burst();
        changed();
      },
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
        flash("친구를 끊었어요");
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
        flash("차단했어요");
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
        flash("차단을 풀었어요");
        changed();
      },
    });

  const remove = () => {
    onClose();
    context?.onRemove?.();
  };

  const footer = context?.me ? (
    context.participationHref ? (
      <Button variant="default" href={context.participationHref}>
        내 참여 설정으로 가기
        <Icon name="arrowRight" size={18} />
      </Button>
    ) : undefined
  ) : !found ? undefined : found.state === "received" ? (
    <>
      <Button variant="default" onClick={() => respond(found.pairId, "delete")}>
        삭제
      </Button>
      <Button variant="primary" onClick={() => respond(found.pairId, "accept")}>
        수락
      </Button>
    </>
  ) : found.state === "sent" ? (
    <Button variant="default" onClick={() => respond(found.pairId, "cancel")}>
      요청 취소
    </Button>
  ) : found.state === "blocked" ? (
    <Button variant="default" onClick={unblock}>
      차단 풀기
    </Button>
  ) : found.state === "none" ? (
    <Button variant="primary" onClick={request}>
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
                  <span className="truncate text-title-small text-fg">{shown.name}</span>
                  {context?.me ? <Label>나</Label> : found ? chips[found.state] : null}
                </p>
                {shown.email ? <p className="mt-0.5 truncate text-body text-fg-muted">{shown.email}</p> : null}
              </div>
            </div>
            {context ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-md border border-line px-4 py-3 text-body">
                <dt className="text-fg-muted">역할</dt>
                <dd className="flex items-center gap-2 text-fg">
                  {context.role === "MANAGER" ? (
                    <>
                      <AdminBadge />
                      관리자
                    </>
                  ) : (
                    "구성원"
                  )}
                </dd>
                {context.joinedAt ? (
                  <>
                    <dt className="text-fg-muted">참여</dt>
                    <dd className="text-fg">{day(context.joinedAt)}</dd>
                  </>
                ) : null}
              </dl>
            ) : null}
            {!context?.me && !found && !failed ? <Skeleton className="h-5 w-40" /> : null}
            {failed ? <p className="text-body text-fg-muted">관계 정보를 불러오지 못했어요</p> : null}
            {found && "spaces" in found ? (
              <section aria-labelledby="person-spaces">
                <h3 id="person-spaces" className="mb-2 text-body-strong text-fg">
                  함께 있는 워크스페이스 <span className="text-fg-muted">{found.spaces.length}</span>
                </h3>
                {found.spaces.length === 0 ? <p className="text-body text-fg-muted">함께 있는 워크스페이스가 없어요</p> : null}
                {found.spaces.length > 0 ? (
                  <ul className="flex flex-col gap-2">
                    {found.spaces.map((space) => (
                      <li key={space.id}>
                        <Link
                          href={`/space?id=${space.id}`}
                          onClick={onClose}
                          className="press group flex min-h-row items-center gap-3 rounded-md border border-line bg-canvas px-3 py-2 transition-[border-color,box-shadow] duration-(--motion-duration-micro) hover:border-line-accent hover:shadow-floating"
                        >
                          <span aria-hidden="true" className="cover size-9 shrink-0 rounded-sm" style={cover(space.id)} />
                          <span className="min-w-0 flex-1 truncate text-body-strong text-fg">{space.name}</span>
                          <Icon name="arrowRight" size={18} className="shrink-0 text-fg-muted transition-transform duration-(--motion-duration-micro) group-hover:translate-x-1 group-hover:text-fg" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ) : null}
            {found?.state === "friend" || context?.onRemove ? (
              <div className="flex flex-wrap gap-1 border-t border-line pt-4">
                {found?.state === "friend" ? (
                  <>
                    <Button variant="danger" size="small" onClick={() => end(found.pairId)}>
                      친구 끊기
                    </Button>
                    <Button variant="danger" size="small" onClick={block}>
                      차단하기
                    </Button>
                  </>
                ) : null}
                {context?.onRemove ? (
                  <Button variant="danger" size="small" onClick={remove}>
                    워크스페이스에서 내보내기
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
      </Dialog>
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </>
  );
}
