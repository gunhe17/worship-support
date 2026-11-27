"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useShell } from "@/features/shell/ShellContext";
import InvitePanel from "@/features/space/InvitePanel";
import MemberDetail from "@/features/space/MemberDetail";
import Unavailable from "@/features/space/Unavailable";
import { api, type InviteRow, type Invites, type Member, type SpaceDetail } from "@/lib/api";
import { cx } from "@/lib/cx";
import { emit, on } from "@/lib/events";
import { day } from "@/lib/time";
import AdminBadge from "@/ui/AdminBadge";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import Avatar from "@/ui/Avatar";
import Label from "@/ui/Label";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import Panel from "@/ui/Panel";
import Popup, { type Confirm } from "@/ui/Popup";
import PeopleRows, { PersonRow } from "@/ui/PeopleRows";
import SectionHead from "@/ui/SectionHead";
import { RowSkeleton } from "@/ui/Skeleton";
import { burst } from "@/ui/burst";
import useLoad from "@/ui/useLoad";
import { flash } from "@/lib/flash";
import { announce } from "@/ui/Announcer";

type Data = { space: SpaceDetail; members: Member[]; invites: Invites | null };

const pastText: Record<InviteRow["state"], string> = {
  pending: "대기 중",
  accepted: "참여함",
  declined: "거절함",
  expired: "만료·취소됨",
};

const relationMeta: Partial<Record<Member["relation"], { label: string; tone: "success" | "accent" | "attention" | "neutral" }>> = {
  friend: { label: "친구", tone: "success" },
  sent: { label: "수락 대기", tone: "attention" },
  received: { label: "요청 받음", tone: "accent" },
  blocked: { label: "차단함", tone: "neutral" },
};

export default function Manage() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const selectedId = params.get("member");
  const { panel } = useShell();
  const [inviting, setInviting] = useState(false);
  const [pastOpen, setPastOpen] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const lastSelected = useRef<string | null>(null);
  const focusAfter = useRef<string | null>(null);
  const { data, error, loading, reload } = useLoad<Data>(async () => {
    const [space, members] = await Promise.all([api.workspace(id), api.members(id)]);
    const invites = space.role === "MANAGER" ? await api.invites(id) : null;
    return { space, members, invites };
  }, [id]);

  useEffect(() => on("workspaces", reload), [reload]);
  useEffect(() => {
    if (params.get("invite") === "1" && data?.space.role === "MANAGER") setInviting(true);
  }, [params, data?.space.role]);

  useEffect(() => {
    if (selectedId) {
      lastSelected.current = selectedId;
      return;
    }
    const target = focusAfter.current ?? lastSelected.current;
    focusAfter.current = null;
    lastSelected.current = null;
    if (!target) return;
    window.requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-row="${target}"]`)?.focus());
  }, [selectedId]);

  if (error && !data) {
    return (
      <Page>
        <Unavailable message={error} onRetry={reload} />
      </Page>
    );
  }

  const space = data?.space;
  const manager = space?.role === "MANAGER";
  const members = data?.members ?? [];
  const selected = members.find((member) => member.id === selectedId) ?? null;
  const base = `/space/manage?id=${id}`;

  const select = (member: Member) => {
    const href = `${base}&member=${member.id}`;
    if (window.matchMedia("(min-width: 1280px)").matches) router.replace(href, { scroll: false });
    else router.push(href);
  };
  const closeDetail = () => router.replace(base, { scroll: false });

  const requestFriend = (member: Member) =>
    setConfirm({
      title: `${member.person?.name ?? ""}님에게 친구 요청을 보낼까요?`,
      detail: "수락하면 서로 친구가 돼요",
      action: "요청 보내기",
      busyAction: "보내는 중",
      run: async () => {
        const result = await api.requestFriend(member.user_id);
        announce(result.result === "accepted" ? `${member.person?.name ?? ""}님과 친구가 되었어요` : "친구 요청을 보냈어요");
        if (result.result === "accepted") burst();
        emit("friends");
        await reload();
      },
    });

  const remove = (member: Member) => {
    const index = members.findIndex((row) => row.id === member.id);
    const next = members[index + 1] ?? members[index - 1] ?? null;
    setConfirm({
      title: `${member.person?.name ?? ""}님을 ‘${space?.name ?? ""}’ 워크스페이스에서 내보낼까요?`,
      detail: "내보낸 사람은 초대 링크로는 다시 들어올 수 없어요",
      action: "내보내기",
      busyAction: "내보내는 중",
      danger: true,
      run: async () => {
        await api.removeMember(id, member.id);
        announce(`${member.person?.name ?? ""}님을 내보냈어요`);
        focusAfter.current = next && next.id !== member.id ? next.id : null;
        await reload();
        emit("workspaces");
        router.replace(base, { scroll: false });
      },
    });
  };

  const cancel = (row: InviteRow) =>
    setConfirm({
      title: "초대를 취소할까요?",
      detail: row.email ?? row.person?.name ?? "",
      action: "초대 취소",
      busyAction: "취소하는 중",
      danger: true,
      run: async () => {
        await api.cancelInvite(id, row.kind, row.id);
        announce("초대를 취소했어요");
        await reload();
        emit("workspaces");
      },
    });

  const resend = (row: InviteRow) =>
    setConfirm({
      title: "초대를 다시 보낼까요?",
      detail: `${row.email ?? row.person?.name ?? ""} · 전에 보낸 초대는 쓸 수 없게 돼요`,
      action: "다시 보내기",
      busyAction: "보내는 중",
      run: async () => {
        await api.resendInvite(id, row.kind, row.id);
        flash(`${row.email ?? row.person?.name ?? ""}에게 초대를 다시 보냈어요`);
        await reload();
      },
    });

  const detail = selected ? (
    <MemberDetail member={selected} workspaceId={id} manager={Boolean(manager)} onRequestFriend={requestFriend} onRemove={remove} />
  ) : null;
  const detailTitle = selected ? (
    <span className="flex items-center gap-2">
      <span className="min-w-0 break-words">{selected.person?.name ?? ""}</span>
      {selected.role === "MANAGER" ? <AdminBadge /> : null}
    </span>
  ) : null;
  const detailSubtitle = selected ? (selected.me ? "나" : selected.role === "MANAGER" ? "관리자" : "구성원") : null;

  return (
    <Page>
      {selected ? (
        <div className="xl:hidden">
          <PageHeader title={detailTitle} description={detailSubtitle} back={{ href: base, label: "구성원" }} />
          {detail}
        </div>
      ) : null}

      <div className={cx(selected && "hidden xl:block")}>
        <PageHeader
          title="구성원"
          count={data ? `${members.length}명` : undefined}
          actions={
            manager ? (
              <Button variant="primary" onClick={() => setInviting(true)}>
                <Icon name="userPlus" size={20} />
                초대하기
              </Button>
            ) : null
          }
        />
        <div className="xl:flex xl:items-start xl:gap-6">
          <div className="flex min-w-0 flex-1 flex-col gap-10">
            {loading && !data ? <RowSkeleton rows={5} /> : null}

            {data ? (
              <section aria-label="구성원 목록">
                <PeopleRows columns={["이름", "나와의 관계", "역할", ""]} className="enter-fade">
                  {members.map((member) => (
                    <MemberRow key={member.id} member={member} selected={member.id === selectedId} onSelect={select} />
                  ))}
                </PeopleRows>
              </section>
            ) : null}

            {data && manager && data.invites && data.invites.sent.length > 0 ? (
              <section aria-labelledby="sent-invites">
                <SectionHead id="sent-invites" title="답을 기다리는 초대" count={data.invites.sent.length} className="mb-3" />
                <PeopleRows>
                  {data.invites.sent.map((row) => (
                    <PersonRow
                      key={row.id}
                      avatar={<span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-muted text-fg-muted"><Icon name={row.kind === "email" ? "mail" : "people"} size={20} /></span>}
                      name={<span className="truncate">{row.email ?? row.person?.name ?? ""}</span>}
                      sub={`${row.kind === "email" ? "이메일 초대" : "친구 초대"} · ${day(row.expires_at)}까지`}
                      status={<Label tone="attention">수락 대기</Label>}
                      buttons
                      actions={
                        <>
                          <Button variant="invisible" size="small" onClick={() => resend(row)}>
                            다시 보내기
                          </Button>
                          <Button variant="invisible" size="small" onClick={() => cancel(row)}>
                            초대 취소
                          </Button>
                        </>
                      }
                    />
                  ))}
                </PeopleRows>
              </section>
            ) : null}

            {data && manager && data.invites && data.invites.past.length > 0 ? (
              <section aria-labelledby="past-invites">
                <button
                  type="button"
                  aria-expanded={pastOpen}
                  aria-controls="past-invite-list"
                  onClick={() => setPastOpen((open) => !open)}
                  className="press flex min-h-touch w-full items-center justify-between gap-4 rounded-sm text-left hover:bg-transparent-hover"
                >
                  <span id="past-invites" className="text-title-small text-fg">
                    지난 초대 <span className="ml-2 text-body-strong font-semibold text-fg-muted">{data.invites.past.length}</span>
                  </span>
                  <Icon name="chevronDown" size={20} className={cx("text-fg-muted transition-transform duration-(--motion-duration-micro)", pastOpen && "rotate-180")} />
                </button>
                {pastOpen ? (
                  <div id="past-invite-list" className="enter-fade mt-3">
                    <PeopleRows>
                      {data.invites.past.map((row) => (
                        <PersonRow
                          key={row.id}
                          avatar={<span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-neutral-muted text-fg-muted"><Icon name={row.kind === "email" ? "mail" : "people"} size={20} /></span>}
                          name={<span className="truncate">{row.email ?? row.person?.name ?? ""}</span>}
                          status={<Label tone={row.state === "accepted" ? "success" : "neutral"}>{pastText[row.state]}</Label>}
                          actions={
                            <Button variant="invisible" size="small" onClick={() => resend(row)}>
                              다시 보내기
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
            <div className="sticky top-[calc(var(--spacing-header)+calc(var(--spacing)*6))] hidden max-h-[calc(100dvh-var(--spacing-header)-calc(var(--spacing)*12))] w-panel shrink-0 overflow-hidden rounded-lg border border-line bg-canvas xl:flex">
              <Panel title={detailTitle} subtitle={detailSubtitle} onClose={closeDetail} closeLabel="구성원 상세 닫기" focusKey={selected.id}>
                {detail}
              </Panel>
            </div>
          ) : null}
        </div>
      </div>

      {data && manager ? (
        <Dialog open={inviting} onClose={() => setInviting(false)} title="사람 초대" description={`‘${data.space.name}’ 워크스페이스`}>
          <InvitePanel
            workspace={{ id, name: data.space.name }}
            members={data.members}
            sent={data.invites?.sent ?? []}
            linkEnabled={data.invites?.link_enabled ?? false}
            onChanged={() => void reload()}
          />
        </Dialog>
      ) : null}
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </Page>
  );
}

function MemberRow({ member, selected, onSelect }: { member: Member; selected: boolean; onSelect: (member: Member) => void }) {
  const name = member.person?.name ?? "";
  const relation = member.me ? null : relationMeta[member.relation];
  return (
    <PersonRow
      onOpen={() => onSelect(member)}
      selected={selected}
      rowKey={member.id}
      label={`${name}${member.role === "MANAGER" ? ", 관리자" : ""}${member.me ? ", 나" : ""} 상세 보기`}
      avatar={<Avatar />}
      name={
        <>
          <span className="truncate">{name}</span>
          {member.role === "MANAGER" ? <AdminBadge /> : null}
          {member.me ? <Label>나</Label> : null}
        </>
      }
      sub={member.person?.email}
      detail={relation ? <Label tone={relation.tone}>{relation.label}</Label> : <span className="text-body text-fg-muted">—</span>}
      status={member.role === "MANAGER" ? <Label tone="accent">관리자</Label> : <Label>구성원</Label>}
    />
  );
}
