"use client";

import { useEffect, useMemo, useState } from "react";

import { api, type Friends, type InviteRow, type Member, type PreservedAccess } from "@/lib/api";
import { copy } from "@/lib/clipboard";
import { cx } from "@/lib/cx";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import { duplicated } from "@/lib/names";
import Button from "@/ui/Button";
import Check from "@/ui/Check";
import Icon from "@/ui/Icon";
import IconButton from "@/ui/IconButton";
import { Name } from "@/ui/ListRow";
import { RowSkeleton } from "@/ui/Skeleton";
import Tabs from "@/ui/Tabs";
import TextInput from "@/ui/TextInput";
import InlineMessage, { type InlineTone } from "@/ui/InlineMessage";

type Tab = "friend" | "email" | "link";
type Pending = { title: string; detail?: string; note?: string; returning?: Array<{ name: string; access: PreservedAccess }>; action: string; danger?: boolean; run: () => Promise<void> };

const roleLabel = { EDITOR: "편집", VIEWER: "보기" } as const;

export default function InvitePanel({
  workspace,
  members,
  sent,
  linkEnabled,
  onChanged,
}: {
  workspace: { id: string; name: string };
  members: Member[];
  sent: InviteRow[];
  linkEnabled: boolean;
  onChanged: () => void;
}) {
  const [tab, setTab] = useState<Tab>("friend");
  const [friends, setFriends] = useState<Friends | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [message, setMessage] = useState<{ place: Tab; tone: InlineTone; text: string } | null>(null);

  useEffect(() => {
    api
      .friends()
      .then(setFriends)
      .catch((failure) => setFailed(say(failure)));
  }, []);

  const memberIds = useMemo(() => new Set(members.map((member) => member.user_id)), [members]);
  const invitedIds = useMemo(() => new Set(sent.filter((row) => row.kind === "friend" && row.recipient_user_id).map((row) => row.recipient_user_id as string)), [sent]);
  const candidates = (friends?.friends ?? []).filter((friend) => friend.person && !memberIds.has(friend.user_id));
  const dup = duplicated(candidates.map((friend) => friend.person));
  const text = query.trim().toLocaleLowerCase("ko");
  const shown = candidates.filter((friend) => !text || friend.person!.name.toLocaleLowerCase("ko").includes(text) || (friend.person!.email ?? "").toLowerCase().includes(text));

  const toggle = (id: string) =>
    setPicked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const ask = (next: Pending) => {
    setActionError(null);
    setPending(next);
  };

  const confirmPending = async () => {
    if (!pending || busy) return;
    setBusy(true);
    setActionError(null);
    try {
      await pending.run();
      setPending(null);
      onChanged();
    } catch (failure) {
      setActionError(say(failure));
    } finally {
      setBusy(false);
    }
  };

  const inviteFriends = async () => {
    if (picked.size === 0) {
      setMessage({ place: "friend", tone: "critical", text: "초대할 친구를 골라 주세요" });
      return;
    }
    const chosen = candidates.filter((friend) => picked.has(friend.user_id));
    let returning: Pending["returning"];
    try {
      const found = await Promise.all(chosen.map((friend) => api.memberAccess(workspace.id, friend.user_id)));
      returning = chosen.flatMap((friend, index) => (found[index].removed ? [{ name: friend.person!.name, access: found[index] }] : []));
    } catch (failure) {
      setMessage({ place: "friend", tone: "critical", text: say(failure) });
      return;
    }
    ask({
      title: `${picked.size}명에게 초대를 보낼까요?`,
      detail: chosen.map((friend) => friend.person!.name).join(", "),
      returning,
      action: "초대 보내기",
      run: async () => {
        await api.inviteFriends(workspace.id, [...picked]);
        setMessage({ place: "friend", tone: "success", text: `${picked.size}명에게 초대를 보냈어요` });
        setPicked(new Set());
        emit("workspaces");
      },
    });
  };

  const inviteEmail = () => {
    const value = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
      setEmailError("이메일 주소를 확인해 주세요");
      return;
    }
    ask({
      title: `${value}에 초대 메일을 보낼까요?`,
      detail: `‘${workspace.name}’ 워크스페이스 초대 코드가 함께 가요`,
      note: "이 워크스페이스에서 내보낸 사람이 이 초대로 돌아오면 이전 문서 권한과 그룹이 다시 살아나요. 어떤 권한이 살아났는지는 알림으로 알려 드려요.",
      action: "메일 보내기",
      run: async () => {
        await api.inviteEmails(workspace.id, [value]);
        setMessage({ place: "email", tone: "success", text: `${value}에 초대 메일을 보냈어요` });
        setEmail("");
        emit("workspaces");
      },
    });
  };

  const copyLink = async () => {
    try {
      const link = await api.link(workspace.id);
      const copied = await copy(`${window.location.origin}/join?token=${link.token}`);
      setMessage(copied ? { place: "link", tone: "success", text: link.created ? "링크를 만들고 복사했어요" : "링크를 복사했어요" } : { place: "link", tone: "critical", text: "복사하지 못했어요" });
      onChanged();
    } catch (failure) {
      setMessage({ place: "link", tone: "critical", text: say(failure) });
    }
  };

  const replaceLink = (mode: "replace" | "disable") =>
    ask({
      title: mode === "replace" ? "새 링크로 바꿀까요?" : "초대 링크를 끌까요?",
      detail: "지금 링크로는 더 이상 들어올 수 없어요",
      action: mode === "replace" ? "새 링크 만들기" : "링크 끄기",
      danger: mode === "disable",
      run: async () => {
        await api.replaceLink(workspace.id, mode);
        setMessage({ place: "link", tone: "success", text: mode === "replace" ? "새 링크로 바꿨어요. 다시 복사해 주세요" : "초대 링크를 껐어요" });
      },
    });

  if (pending) {
    return (
      <div className="enter-fade flex flex-col gap-4" role="group" aria-label="보내기 전 확인">
        <div>
          <p className="text-title-small text-fg">{pending.title}</p>
          {pending.detail ? <p className="mt-2 text-body break-words text-fg-muted">{pending.detail}</p> : null}
          {pending.note ? <p className="mt-2 text-body break-words text-fg-muted">{pending.note}</p> : null}
        </div>
        {pending.returning && pending.returning.length > 0 ? (
          <div className="flex flex-col gap-3 rounded-md border border-line-attention-muted bg-attention-muted p-4">
            <p className="text-body-strong text-fg">내보낸 사람이 있어요. 초대를 받으면 이전 권한이 다시 살아나요</p>
            {pending.returning.map((person) => (
              <div key={person.name} className="text-body text-fg">
                <p className="text-body-strong">{person.name}</p>
                {person.access.documents.length === 0 && person.access.groups.length === 0 ? (
                  <p className="text-fg-muted">다시 살아날 권한이 없어요</p>
                ) : (
                  <ul className="mt-1 flex flex-col gap-0.5">
                    {person.access.documents.map((document) => (
                      <li key={`document-${document.name}`}>
                        문서 ‘{document.name}’ · {roleLabel[document.role]}
                      </li>
                    ))}
                    {person.access.groups.map((group) => (
                      <li key={`group-${group}`}>그룹 ‘{group}’</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : null}
        {actionError ? (
          <p role="alert" className="flex items-start gap-2 text-body text-fg-danger">
            <Icon name="alert" size={20} className="shrink-0" />
            {actionError}
          </p>
        ) : null}
        <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
          <Button variant="default" onClick={() => setPending(null)} disabled={busy} className="w-full md:w-auto">
            돌아가기
          </Button>
          <Button variant={pending.danger ? "danger" : "primary"} onClick={confirmPending} busy={busy} busyLabel="보내는 중" className="w-full md:w-auto" autoFocus>
            {pending.action}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <Tabs
        label="초대 방법"
        idPrefix="invite"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "friend", label: "친구" },
          { value: "email", label: "이메일" },
          { value: "link", label: "링크" },
        ]}
      />

      {tab === "friend" ? (
        <div role="tabpanel" id="invite-panel-friend" aria-labelledby="invite-tab-friend" className="flex flex-col gap-3">
          <TextInput label="친구 찾기" labelHidden value={query} onChange={setQuery} search placeholder="이름이나 이메일로 찾기" name="friend-search" />
          {failed ? <p className="text-body text-fg-muted">{failed}</p> : null}
          {!friends && !failed ? <RowSkeleton rows={3} /> : null}
          {friends && candidates.length === 0 ? <p className="py-2 text-body text-fg-muted">초대할 수 있는 친구가 없어요</p> : null}
          {friends && candidates.length > 0 && shown.length === 0 ? <p className="py-2 text-body text-fg-muted">찾는 친구가 없어요</p> : null}
          {shown.length > 0 ? (
            <ul className="overflow-hidden rounded-md border border-line divide-y divide-line">
              {shown.map((friend) => {
                const person = friend.person!;
                const invited = invitedIds.has(friend.user_id);
                return (
                  <li key={friend.user_id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={invited ? undefined : picked.has(friend.user_id)}
                      aria-disabled={invited || undefined}
                      onClick={() => (invited ? undefined : toggle(friend.user_id))}
                      className={cx(
                        "flex min-h-control w-full items-center gap-3 px-4 py-2 text-left transition-colors duration-(--motion-duration-micro)",
                        invited ? "cursor-default" : "hover:bg-transparent-hover",
                      )}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-2 text-body text-fg">
                        <Name name={person.name} email={person.email} duplicate={dup.has(person.name)} />
                      </span>
                      {invited ? <span className="text-body text-fg-muted">초대를 보냈어요</span> : <Check checked={picked.has(friend.user_id)} />}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="link" href="/friends?add=1">
              <Icon name="userPlus" size={16} />
              친구 추가
            </Button>
            <Button variant="primary" onClick={inviteFriends}>
              {picked.size === 0 ? "초대하기" : `${picked.size}명 초대하기`}
            </Button>
          </div>
          {message?.place === "friend" ? <InlineMessage tone={message.tone}>{message.text}</InlineMessage> : null}
        </div>
      ) : null}

      {tab === "email" ? (
        <div role="tabpanel" id="invite-panel-email" aria-labelledby="invite-tab-email" className="flex flex-col gap-3">
          <TextInput
            label="이메일 주소"
            required
            value={email}
            onChange={(value) => {
              setEmail(value);
              setEmailError(null);
            }}
            placeholder="name@example.com"
            type="email"
            error={emailError}
            hint="초대 메일에 6자리 코드가 함께 가요"
            onEnter={inviteEmail}
            name="invite-email"
            autoComplete="email"
          />
          <div className="flex justify-end">
            <Button variant="primary" onClick={inviteEmail}>
              초대 메일 보내기
            </Button>
          </div>
          {message?.place === "email" ? <InlineMessage tone={message.tone}>{message.text}</InlineMessage> : null}
        </div>
      ) : null}

      {tab === "link" ? (
        <div role="tabpanel" id="invite-panel-link" aria-labelledby="invite-tab-link" className="flex flex-col gap-3">
          <p className="text-body text-fg">{linkEnabled ? "초대 링크가 켜져 있어요. 링크를 받은 사람은 바로 참여해요" : "링크를 처음 복사할 때 초대 링크가 만들어져요"}</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {linkEnabled ? (
              <div className="flex flex-wrap gap-1">
                <IconButton icon="refresh" label="새 링크 만들기 (이전 링크는 더 쓸 수 없어요)" onClick={() => replaceLink("replace")} />
                <Button variant="danger" size="small" onClick={() => replaceLink("disable")}>
                  링크 끄기
                </Button>
              </div>
            ) : (
              <span />
            )}
            <Button variant="primary" onClick={copyLink}>
              <Icon name="copy" size={20} />
              링크 복사
            </Button>
          </div>
          {message?.place === "link" ? <InlineMessage tone={message.tone}>{message.text}</InlineMessage> : null}
        </div>
      ) : null}
    </div>
  );
}
