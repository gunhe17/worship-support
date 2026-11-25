"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import AddFriendDialog from "@/features/friends/AddFriendDialog";
import FriendDetail from "@/features/friends/FriendDetail";
import { useShell } from "@/features/shell/ShellContext";
import { api, type Friends as FriendsData, type Friendship } from "@/lib/api";
import { cx } from "@/lib/cx";
import { emit, on } from "@/lib/events";
import { say } from "@/lib/messages";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Avatar from "@/ui/Avatar";
import PeopleRows, { Chip, PersonRow } from "@/ui/PeopleRows";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import Panel from "@/ui/Panel";
import Popup, { type Confirm } from "@/ui/Popup";
import SectionHead from "@/ui/SectionHead";
import { RowSkeleton } from "@/ui/Skeleton";
import { Empty, Failed } from "@/ui/State";
import { toast } from "@/ui/Toaster";
import useLoad from "@/ui/useLoad";

export default function Friends() {
  const router = useRouter();
  const params = useSearchParams();
  const selectedId = params.get("friend");
  const { panel } = useShell();
  const { data, error, loading, reload } = useLoad<FriendsData>(() => api.friends());
  const [adding, setAdding] = useState(false);
  const [blockedOpen, setBlockedOpen] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const lastSelected = useRef<string | null>(null);

  useEffect(() => {
    if (params.get("link") === "1" || params.get("add") === "1") setAdding(true);
  }, [params]);
  useEffect(() => on("friends", reload), [reload]);
  useEffect(() => {
    if (selectedId) {
      lastSelected.current = selectedId;
      return;
    }
    const target = lastSelected.current;
    lastSelected.current = null;
    if (target) window.requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-row="${target}"]`)?.focus());
  }, [selectedId]);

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
      await changed();
    } catch (failure) {
      toast(say(failure), "error");
      void reload();
    } finally {
      setBusy(null);
    }
  };

  const selected = data?.friends.find((row) => row.pair_id === selectedId) ?? null;
  const select = (row: Friendship) => {
    const href = `/friends?friend=${row.pair_id}`;
    if (window.matchMedia("(min-width: 1280px)").matches) router.replace(href, { scroll: false });
    else router.push(href);
  };
  const closeDetail = () => router.replace("/friends", { scroll: false });

  const end = (row: Friendship) =>
    setConfirm({
      title: `${row.person?.name ?? ""}님과 친구를 끊을까요?`,
      detail: "상대에게 알리지 않아요. 다시 친구가 되려면 새로 요청해야 해요",
      action: "친구 끊기",
      busyAction: "끊는 중",
      danger: true,
      run: async () => {
        await api.respondFriend(row.pair_id, "end");
        toast("친구를 끊었어요");
        router.replace("/friends", { scroll: false });
        await changed();
      },
    });

  const block = (row: Friendship) =>
    setConfirm({
      title: `${row.person?.name ?? ""}님을 차단할까요?`,
      detail: "친구가 끊기고, 서로 친구 요청과 워크스페이스 초대를 보낼 수 없어요. 상대에게 알리지 않아요",
      action: "차단",
      busyAction: "차단하는 중",
      danger: true,
      run: async () => {
        await api.block(row.user_id, "block");
        toast("차단했어요");
        router.replace("/friends", { scroll: false });
        await changed();
      },
    });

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


  const detail = selected ? <FriendDetail friend={selected} onEnd={end} onBlock={block} /> : null;

  return (
    <Page>
      {selected ? (
        <div className="xl:hidden">
          <PageHeader title={selected.person?.name ?? ""} description="친구" back={{ href: "/friends", label: "친구" }} />
          {detail}
        </div>
      ) : null}

      <div className={cx(selected && "hidden xl:block")}>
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
        <div className="xl:flex xl:items-start xl:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-10">
            {loading && !data ? <RowSkeleton rows={5} /> : null}
            {error && !data ? <Failed message={error} onRetry={reload} /> : null}

            {data && data.received.length > 0 ? (
              <section aria-labelledby="received-requests">
                <SectionHead id="received-requests" title="받은 친구 요청" count={data.received.length} className="mb-3" />
                <PeopleRows>
                  {data.received.map((row) => (
                    <PersonRow
                      key={row.pair_id}
                      avatar={<Avatar name={row.person?.name ?? ""} seed={row.user_id} />}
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
                        onOpen={() => select(row)}
                        selected={row.pair_id === selectedId}
                        label={`${row.person?.name ?? ""} 상세 보기`}
                        avatar={<Avatar name={row.person?.name ?? ""} seed={row.user_id} />}
                        name={<span className="truncate">{row.person?.name ?? ""}</span>}
                        sub={row.person?.email}
                        detail={<Spaces row={row} />}
                        status={<Chip tone="success">친구</Chip>}
                        actions={<Icon name="chevronRight" size={20} className="text-muted" />}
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
                      avatar={<Avatar name={row.person?.name ?? ""} seed={row.user_id} />}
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
                  onClick={() => setBlockedOpen((open) => !open)}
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
                          avatar={<Avatar name={row.person?.name ?? ""} seed={row.user_id} />}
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

          {selected && panel !== "notifications" ? (
            <div className="sticky top-[calc(var(--spacing-header)+var(--w-space-s6))] hidden max-h-[calc(100dvh-var(--spacing-header)-var(--w-space-s12))] w-panel shrink-0 overflow-hidden rounded-lg border border-line bg-surface shadow-soft xl:flex">
              <Panel title={selected.person?.name ?? ""} subtitle="친구" onClose={closeDetail} closeLabel="친구 상세 닫기" focusKey={selected.pair_id}>
                {detail}
              </Panel>
            </div>
          ) : null}
        </div>
      </div>

      <AddFriendDialog open={adding} onClose={() => setAdding(false)} onChanged={() => void reload()} />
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
