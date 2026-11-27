"use client";

import { useEffect, useState } from "react";

import { ask, done } from "@/features/friends/confirmText";
import PersonDialog from "@/features/friends/PersonDialog";
import { api, type Notice, type Person } from "@/lib/api";
import { cx } from "@/lib/cx";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import { ago } from "@/lib/time";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Label from "@/ui/Label";
import Popup, { type Confirm } from "@/ui/Popup";
import { burst } from "@/ui/burst";
import { flash } from "@/lib/flash";
import { announce } from "@/ui/Announcer";

const category: Record<string, string> = {
  FRIEND_REQUEST: "친구 요청",
  FRIEND_ACCEPTED: "친구",
  WORKSPACE_INVITE: "워크스페이스 초대",
  WORKSPACE_INVITE_DECLINED: "워크스페이스 초대",
  MEMBER_JOINED: "구성원",
  MEMBER_RETURNED: "구성원",
  MEMBER_LEFT: "구성원",
  MEMBER_REMOVED: "워크스페이스",
  MANAGER_TRANSFERRED: "관리자",
  WORKSPACE_CLOSED: "워크스페이스",
};

const result: Record<string, Record<string, { label: string; tone: "success" | "neutral" }>> = {
  FRIEND_REQUEST: { accepted: { label: "수락함", tone: "success" }, closed: { label: "처리됨", tone: "neutral" } },
  WORKSPACE_INVITE: {
    accepted: { label: "참여함", tone: "success" },
    declined: { label: "거절함", tone: "neutral" },
    expired: { label: "만료·취소됨", tone: "neutral" },
  },
};

export default function NotificationList({
  items,
  unread,
  onSettle,
  onReload,
  compact,
}: {
  items: Notice[];
  unread: Set<string>;
  onSettle: (id: string, state: Notice["action_state"]) => void;
  onReload: () => void;
  compact?: boolean;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [restored, setRestored] = useState<Set<string>>(new Set());
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [invites, setInvites] = useState<Map<string, string>>(new Map());
  const [person, setPerson] = useState<Person | null>(null);

  const pendingInvites = items.some((item) => item.kind === "WORKSPACE_INVITE" && item.action_state === "pending");
  useEffect(() => {
    if (!pendingInvites) return;
    api
      .workspaces()
      .then((found) => setInvites(new Map(found.received_invites.map((invite) => [invite.id, invite.workspace.name]))))
      .catch(() => setInvites(new Map()));
  }, [pendingInvites]);

  const act = async (notice: Notice, run: () => Promise<void>) => {
    setBusy(notice.id);
    try {
      await run();
    } catch (failure) {
      flash(say(failure), "critical");
      onReload();
    } finally {
      setBusy(null);
    }
  };

  const friend = (notice: Notice, kind: "accept" | "delete") => {
    const name = notice.actor?.name ?? "";
    setConfirm({
      ...ask[kind](name),
      run: async () => {
        await api.respondFriend(notice.target_id!, kind === "accept" ? "accept" : "end");
        onSettle(notice.id, kind === "accept" ? "accepted" : "closed");
        emit("friends");
        announce(done[kind](name));
        if (kind === "accept") burst();
      },
    });
  };

  const invite = (notice: Notice, answer: "accept" | "decline") => {
    const name = invites.get(notice.target_id ?? "");
    setConfirm({
      title: name
        ? answer === "accept"
          ? `‘${name}’ 워크스페이스에 참여할까요?`
          : `‘${name}’ 워크스페이스 초대를 거절할까요?`
        : answer === "accept"
          ? "이 워크스페이스에 참여할까요?"
          : "이 워크스페이스 초대를 거절할까요?",
      action: answer === "accept" ? "참여하기" : "거절",
      busyAction: answer === "accept" ? "참여하는 중" : "거절하는 중",
      run: async () => {
        const answered = await api.answerInvite(notice.target_id!, answer);
        onSettle(notice.id, answer === "accept" ? "accepted" : "declined");
        emit("workspaces");
        emit("notifications");
        announce(answer === "accept" ? `‘${answered.workspace.name}’ 워크스페이스에 참여했어요` : "초대를 거절했어요");
        if (answer === "accept") burst();
      },
    });
  };

  const restore = (notice: Notice) =>
    act(notice, async () => {
      const found = await api.restoreMember(notice.target_id!);
      setRestored((current) => new Set(current).add(notice.id));
      flash(`이전 권한을 되살렸어요 · 그룹 ${found.groups}개 · 문서 ${found.grants}개`);
    });

  return (
    <>
      <ul className={cx("divide-y divide-line", compact ? "" : "overflow-hidden rounded-md border border-line bg-canvas")}>
        {items.map((notice) => {
          const done = notice.action_state && notice.action_state !== "pending" ? result[notice.kind]?.[notice.action_state] : null;
          const fresh = unread.has(notice.id);
          return (
            <li key={notice.id} className={cx("flex gap-3 py-4", compact ? "px-0" : "px-4")}>
              {notice.actor ? (
                <button
                  type="button"
                  aria-label={`${notice.actor.name}님 프로필 보기`}
                  onClick={() => setPerson(notice.actor)}
                  className="press shrink-0 self-start rounded-full transition-opacity duration-(--motion-duration-micro) hover:opacity-80"
                >
                  <Avatar size={40} />
                </button>
              ) : (
                <span className="mt-0.5 shrink-0 text-fg-muted">
                  <Icon name={notice.kind.startsWith("FRIEND") ? "people" : notice.kind.startsWith("MANAGER") ? "settings" : "spaces"} size={20} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-body text-fg">
                  <Emphasis text={notice.text} name={notice.actor?.name} onOpen={notice.actor ? () => setPerson(notice.actor) : undefined} />
                </p>
                <p className="mt-1 text-body text-fg-muted">
                  {category[notice.kind] ?? "알림"} · <time dateTime={notice.created_at}>{ago(notice.created_at)}</time>
                </p>
                {notice.action_state === "pending" && notice.kind === "FRIEND_REQUEST" ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="default" size="small" onClick={() => friend(notice, "delete")}>
                      삭제
                    </Button>
                    <Button variant="primary" size="small" onClick={() => friend(notice, "accept")}>
                      수락
                    </Button>
                  </div>
                ) : null}
                {notice.action_state === "pending" && notice.kind === "WORKSPACE_INVITE" ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="default" size="small" onClick={() => invite(notice, "decline")}>
                      거절
                    </Button>
                    <Button variant="primary" size="small" onClick={() => invite(notice, "accept")}>
                      참여하기
                    </Button>
                  </div>
                ) : null}
                {notice.kind === "MEMBER_RETURNED" && !restored.has(notice.id) ? (
                  <div className="mt-3">
                    <Button variant="default" size="small" busy={busy === notice.id} busyLabel="되살리는 중" onClick={() => restore(notice)}>
                      이전 권한 되살리기
                    </Button>
                  </div>
                ) : null}
                {restored.has(notice.id) ? (
                  <div className="mt-2">
                    <Label tone="success">권한 되살림</Label>
                  </div>
                ) : null}
                {done ? (
                  <div className="mt-2">
                    <Label tone={done.tone}>{done.label}</Label>
                  </div>
                ) : null}
              </div>
              {fresh ? <span className="mt-2 size-2 shrink-0 rounded-full bg-accent" role="img" aria-label="안 읽음" /> : null}
            </li>
          );
        })}
      </ul>
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
      <PersonDialog person={person} onClose={() => setPerson(null)} />
    </>
  );
}

function Emphasis({ text, name, onOpen }: { text: string; name?: string; onOpen?: () => void }) {
  if (!name || !text.startsWith(`${name}님`)) return <>{text}</>;
  return (
    <>
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="press rounded-xs font-semibold text-fg underline-offset-4 hover:text-fg-accent hover:underline"
        >
          {name}
        </button>
      ) : (
        <strong className="font-semibold">{name}</strong>
      )}
      {text.slice(name.length)}
    </>
  );
}
