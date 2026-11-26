"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import AddFriendDialog from "@/features/friends/AddFriendDialog";
import PersonDialog from "@/features/friends/PersonDialog";
import { api, type Friends as FriendsData, type Friendship, type Person } from "@/lib/api";
import { cx } from "@/lib/cx";
import { emit, on } from "@/lib/events";
import { say } from "@/lib/messages";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import PeopleRows, { Chip, PersonRow } from "@/ui/PeopleRows";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import Popup, { type Confirm } from "@/ui/Popup";
import SectionHead from "@/ui/SectionHead";
import { RowSkeleton } from "@/ui/Skeleton";
import { Empty, Failed } from "@/ui/State";
import { burst } from "@/ui/burst";
import { toast } from "@/ui/Toaster";
import useLoad from "@/ui/useLoad";

export default function Friends() {
  const params = useSearchParams();
  const { data, error, loading, reload } = useLoad<FriendsData>(() => api.friends());
  const [adding, setAdding] = useState(false);
  const [blockedOpen, setBlockedOpen] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [person, setPerson] = useState<Person | null>(null);

  useEffect(() => {
    if (params.get("link") === "1" || params.get("add") === "1") setAdding(true);
  }, [params]);
  useEffect(() => on("friends", reload), [reload]);

  const changed = async () => {
    emit("friends");
    emit("notifications");
    await reload();
  };

  const respond = async (row: Friendship, action: "accept" | "end") => {
    setBusy(row.pair_id);
    try {
      await api.respondFriend(row.pair_id, action);
      toast(action === "accept" ? `${row.person?.name ?? ""}님과 친구가 되었어요` : "친구 요청을 삭제했어요");
      if (action === "accept") burst();
      await changed();
    } catch (failure) {
      toast(say(failure), "error");
      void reload();
    } finally {
      setBusy(null);
    }
  };

  const open = (userId: string, found: Person | null) => setPerson({ id: userId, name: found?.name ?? "", email: found?.email ?? null });

  const unblock = (row: FriendsData["blocked"][number]) =>
    setConfirm({
      title: `${row.person?.name ?? ""}님 차단을 풀까요?`,
      detail: "친구 관계는 되살아나지 않아요",
      action: "차단 풀기",
      busyAction: "푸는 중",
      run: async () => {
        await api.block(row.user_id, "unblock");
        toast("차단을 풀었어요");
        await changed();
      },
    });

  return (
    <Page>
      <PageHeader
        title="친구"
        count={data ? `${data.friends.length}명` : undefined}
        actions={
          <Button variant="primary" onClick={() => setAdding(true)}>
            <Icon name="userPlus" size={20} />
            친구 추가
          </Button>
        }
      />
      <div className="flex min-w-0 flex-col gap-10">
        {loading && !data ? <RowSkeleton rows={5} /> : null}
        {error && !data ? <Failed message={error} onRetry={reload} /> : null}

        {data && data.received.length > 0 ? (
          <section aria-labelledby="received-requests">
            <SectionHead id="received-requests" title="받은 친구 요청" count={data.received.length} className="mb-3" />
            <PeopleRows>
              {data.received.map((row) => (
                <PersonRow
                  key={row.pair_id}
                  onOpenPerson={() => open(row.user_id, row.person)}
                  label={`${row.person?.name ?? ""} 프로필 보기`}
                  avatar={<Avatar />}
                  name={<span className="truncate">{row.person?.name ?? ""}</span>}
                  sub={row.person?.email}
                  detail={<Spaces row={row} />}
                  status={<Chip tone="accent">요청 받음</Chip>}
                  buttons
                  actions={
                    <>
                      <Button variant="secondary" size="compact" disabled={busy === row.pair_id} onClick={() => respond(row, "end")}>
                        삭제
                      </Button>
                      <Button variant="primary" size="compact" busy={busy === row.pair_id} busyLabel="수락하는 중" onClick={() => respond(row, "accept")}>
                        수락
                      </Button>
                    </>
                  }
                />
              ))}
            </PeopleRows>
          </section>
        ) : null}

        {data ? (
          <section aria-labelledby="friend-list">
            <SectionHead id="friend-list" title="내 친구" count={data.friends.length} className="mb-3" />
            {data.friends.length === 0 ? (
              <Empty text="아직 친구가 없어요" />
            ) : (
              <PeopleRows columns={["이름", "함께하는 워크스페이스", "관계", ""]} className="enter-fade">
                {data.friends.map((row) => (
                  <PersonRow
                    key={row.pair_id}
                    rowKey={row.pair_id}
                    onOpen={() => open(row.user_id, row.person)}
                    label={`${row.person?.name ?? ""} 프로필 보기`}
                    avatar={<Avatar />}
                    name={<span className="truncate">{row.person?.name ?? ""}</span>}
                    sub={row.person?.email}
                    detail={<Spaces row={row} />}
                    status={<Chip tone="success">친구</Chip>}
                  />
                ))}
              </PeopleRows>
            )}
          </section>
        ) : null}

        {data && data.sent.length > 0 ? (
          <section aria-labelledby="sent-requests">
            <SectionHead id="sent-requests" title="보낸 요청" count={data.sent.length} className="mb-3" />
            <PeopleRows>
              {data.sent.map((row) => (
                <PersonRow
                  key={row.pair_id}
                  onOpenPerson={() => open(row.user_id, row.person)}
                  label={`${row.person?.name ?? ""} 프로필 보기`}
                  avatar={<Avatar />}
                  name={<span className="truncate">{row.person?.name ?? ""}</span>}
                  sub={row.person?.email}
                  detail={<Spaces row={row} />}
                  status={<Chip tone="warning">수락 대기</Chip>}
                  actions={
                    <Button variant="quiet" size="compact" disabled={busy === row.pair_id} onClick={() => respond(row, "end")}>
                      요청 취소
                    </Button>
                  }
                />
              ))}
            </PeopleRows>
          </section>
        ) : null}

        {data && data.blocked.length > 0 ? (
          <section aria-labelledby="blocked-people">
            <button
              type="button"
              aria-expanded={blockedOpen}
              aria-controls="blocked-list"
              onClick={() => setBlockedOpen((value) => !value)}
              className="press flex min-h-touch w-full items-center justify-between gap-4 rounded-sm text-left hover:bg-selected"
            >
              <span id="blocked-people" className="text-section text-ink">
                차단한 사람 <span className="ml-2 text-label font-semibold text-secondary">{data.blocked.length}</span>
              </span>
              <Icon name="chevronDown" size={20} className={cx("text-secondary transition-transform duration-(--w-motion-micro)", blockedOpen && "rotate-180")} />
            </button>
            {blockedOpen ? (
              <div id="blocked-list" className="enter-fade mt-3">
                <PeopleRows>
                  {data.blocked.map((row) => (
                    <PersonRow
                      key={row.id}
                      onOpenPerson={() => open(row.user_id, row.person)}
                      label={`${row.person?.name ?? ""} 프로필 보기`}
                      avatar={<Avatar />}
                      name={row.person?.name ?? ""}
                      status={<Chip>차단함</Chip>}
                      actions={
                        <Button variant="quiet" size="compact" onClick={() => unblock(row)}>
                          차단 풀기
                        </Button>
                      }
                    />
                  ))}
                </PeopleRows>
              </div>
            ) : null}
          </section>
        ) : null}
      </div>

      <AddFriendDialog open={adding} onClose={() => setAdding(false)} onChanged={() => void reload()} />
      <PersonDialog person={person} onClose={() => setPerson(null)} />
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </Page>
  );
}

function Spaces({ row }: { row: Friendship }) {
  const spaces = row.shared_spaces ?? [];
  if (spaces.length === 0) return <span className="text-label font-normal text-muted">함께하는 워크스페이스 없음</span>;
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span className="truncate">{spaces[0].name}</span>
      {spaces.length > 1 ? <span className="shrink-0 rounded-full bg-canvas px-2 text-label font-semibold text-secondary tabular-nums">+{spaces.length - 1}</span> : null}
    </span>
  );
}
