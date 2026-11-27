"use client";

import { useEffect, useState } from "react";

import { cover } from "@/features/workspaces/WorkspaceCard";
import { api, type ReceivedInvite } from "@/lib/api";
import { emit, on } from "@/lib/events";
import { day } from "@/lib/time";
import Button from "@/ui/Button";
import Label from "@/ui/Label";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import Popup, { type Confirm } from "@/ui/Popup";
import { RowSkeleton } from "@/ui/Skeleton";
import { Empty, Failed } from "@/ui/State";
import PeopleRows, { PersonRow } from "@/ui/PeopleRows";
import { burst } from "@/ui/burst";
import useLoad from "@/ui/useLoad";
import { announce } from "@/ui/Announcer";

export default function Invitations() {
  const { data, error, loading, reload } = useLoad<ReceivedInvite[]>(async () => (await api.workspaces()).received_invites);
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  useEffect(() => on("workspaces", reload), [reload]);

  const answer = (invite: ReceivedInvite, choice: "accept" | "decline") =>
    setConfirm({
      title: choice === "accept" ? `‘${invite.workspace.name}’ 워크스페이스에 참여할까요?` : `‘${invite.workspace.name}’ 워크스페이스 초대를 거절할까요?`,
      action: choice === "accept" ? "참여하기" : "거절",
      busyAction: choice === "accept" ? "참여하는 중" : "거절하는 중",
      run: async () => {
        try {
          const answered = await api.answerInvite(invite.id, choice);
          announce(choice === "accept" ? `‘${answered.workspace.name}’ 워크스페이스에 참여했어요` : "초대를 거절했어요");
          if (choice === "accept") burst();
        } finally {
          await reload();
          emit("workspaces");
          emit("notifications");
        }
      },
    });

  const count = data?.length ?? 0;
  return (
    <Page>
      <PageHeader title="받은 초대" count={data ? `${count}건` : undefined} />
      {loading && !data ? <RowSkeleton rows={3} /> : null}
      {error && !data ? <Failed message={error} onRetry={reload} /> : null}
      {data && count === 0 ? <Empty text="지금 답할 초대가 없어요" /> : null}
      {data && count > 0 ? (
        <PeopleRows className="enter-fade">
          {data.map((invite) => (
            <PersonRow
              key={invite.id}
              avatar={<span aria-hidden="true" className="cover size-10 shrink-0 rounded-sm" style={cover(invite.workspace.id)} />}
              name={<span className="truncate">{invite.workspace.name}</span>}
              sub={`${invite.workspace.manager?.name ?? ""}님이 초대했어요 · 구성원 ${invite.workspace.member_count}명`}
              detail={<span className="text-body text-fg-muted">{day(invite.expires_at)}까지</span>}
              status={<Label tone="accent">초대 받음</Label>}
              buttons
              actions={
                <>
                  <Button variant="default" size="small" onClick={() => answer(invite, "decline")}>
                    거절
                  </Button>
                  <Button variant="primary" size="small" onClick={() => answer(invite, "accept")}>
                    참여하기
                  </Button>
                </>
              }
            />
          ))}
        </PeopleRows>
      ) : null}
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </Page>
  );
}
