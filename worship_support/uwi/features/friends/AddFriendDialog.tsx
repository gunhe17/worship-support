"use client";

import { useEffect, useState } from "react";

import { api, type Person } from "@/lib/api";
import { copy } from "@/lib/clipboard";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import { duplicated } from "@/lib/names";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import IconButton from "@/ui/IconButton";
import { Name } from "@/ui/ListRow";
import { RowSkeleton } from "@/ui/Skeleton";
import { burst } from "@/ui/burst";
import InlineMessage, { type InlineTone } from "@/ui/InlineMessage";
import { announce } from "@/ui/Announcer";

type Candidate = { person: Person; spaces: string[] };

export default function AddFriendDialog({ open, onClose, onChanged }: { open: boolean; onClose: () => void; onChanged: () => void }) {
  const [candidates, setCandidates] = useState<Candidate[] | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [pending, setPending] = useState<Candidate | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copied, setCopied] = useState<{ tone: InlineTone; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setCandidates(null);
    setFailed(null);
    setPending(null);
    (async () => {
      const { spaces } = await api.workspaces();
      const lists = await Promise.all(spaces.map((space) => api.members(space.id).then((members) => ({ space, members }))));
      const found = new Map<string, Candidate>();
      for (const { space, members } of lists) {
        for (const member of members) {
          if (member.me || member.relation !== "none" || !member.person) continue;
          const current = found.get(member.user_id) ?? { person: member.person, spaces: [] };
          current.spaces.push(space.name);
          found.set(member.user_id, current);
        }
      }
      setCandidates([...found.values()].sort((a, b) => a.person.name.localeCompare(b.person.name, "ko")));
    })().catch((failure) => setFailed(say(failure)));
  }, [open]);

  const copyLink = async (mode: "get" | "replace") => {
    try {
      const link = await api.friendLink(mode);
      const done = await copy(`${window.location.origin}/friend-link?token=${link.token}`);
      setCopied(
        done
          ? { tone: "success", text: mode === "replace" ? "새 링크를 복사했어요. 전에 보낸 링크는 쓸 수 없어요" : "친구 링크를 복사했어요" }
          : { tone: "critical", text: "복사하지 못했어요" },
      );
    } catch (failure) {
      setCopied({ tone: "critical", text: say(failure) });
    }
  };

  const request = async () => {
    if (!pending || busy) return;
    setBusy(true);
    setActionError(null);
    try {
      const result = await api.requestFriend(pending.person.id);
      announce(result.result === "accepted" ? `${pending.person.name}님과 친구가 되었어요` : "친구 요청을 보냈어요");
      if (result.result === "accepted") burst();
      setCandidates((current) => current?.filter((item) => item.person.id !== pending.person.id) ?? null);
      setPending(null);
      emit("friends");
      onChanged();
    } catch (failure) {
      setActionError(say(failure));
    } finally {
      setBusy(false);
    }
  };

  const dup = duplicated((candidates ?? []).map((candidate) => candidate.person));

  return (
    <Dialog open={open} onClose={onClose} busy={busy} title="친구 추가">
      {pending ? (
        <div className="enter-fade flex flex-col gap-4" role="group" aria-label="보내기 전 확인">
          <div>
            <p className="text-title-small text-fg">{pending.person.name}님에게 친구 요청을 보낼까요?</p>
            <p className="mt-2 text-body text-fg-muted">수락하면 서로 친구가 돼요</p>
          </div>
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
            <Button variant="primary" onClick={request} busy={busy} busyLabel="보내는 중" className="w-full md:w-auto" autoFocus>
              요청 보내기
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <section aria-labelledby="friend-link-title">
            <h3 id="friend-link-title" className="text-body-strong text-fg">
              내 친구 링크
            </h3>
            <p className="mt-1 text-body text-fg-muted">링크를 연 사람이 나에게 친구 요청을 보낼 수 있어요</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => copyLink("get")}>
                <Icon name="copy" size={20} />
                링크 복사
              </Button>
              <IconButton icon="refresh" label="새 링크 만들기 (이전 링크는 더 쓸 수 없어요)" onClick={() => copyLink("replace")} />
            </div>
            {copied ? <InlineMessage tone={copied.tone} className="mt-2">{copied.text}</InlineMessage> : null}
          </section>
          <section aria-labelledby="same-workspace-title">
            <h3 id="same-workspace-title" className="mb-3 text-body-strong text-fg">
              같은 워크스페이스 사람
            </h3>
            {failed ? <p className="text-body text-fg-muted">{failed}</p> : null}
            {!candidates && !failed ? <RowSkeleton rows={3} /> : null}
            {candidates && candidates.length === 0 ? <p className="text-body text-fg-muted">요청을 보낼 수 있는 사람이 없어요</p> : null}
            {candidates && candidates.length > 0 ? (
              <ul className="overflow-hidden rounded-md border border-line divide-y divide-line">
                {candidates.map((candidate) => (
                  <li key={candidate.person.id} className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="flex min-w-0 items-center gap-2 text-body-strong text-fg">
                        <Name name={candidate.person.name} email={candidate.person.email} duplicate={dup.has(candidate.person.name)} />
                      </p>
                      <p className="truncate text-body text-fg-muted">
                        {candidate.spaces.length > 1 ? `${candidate.spaces[0]} 외 ${candidate.spaces.length - 1}곳` : candidate.spaces[0]}
                      </p>
                    </div>
                    <Button variant="default" size="small" onClick={() => setPending(candidate)}>
                      친구 요청 보내기
                    </Button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        </div>
      )}
    </Dialog>
  );
}
