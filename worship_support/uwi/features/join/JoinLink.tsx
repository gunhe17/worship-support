"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { cover } from "@/features/workspaces/WorkspaceCard";
import { api, type Preview } from "@/lib/api";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Page from "@/ui/Page";
import Skeleton from "@/ui/Skeleton";
import { burst } from "@/ui/burst";
import { toast } from "@/ui/Toaster";
import useLoad from "@/ui/useLoad";

export default function JoinLink() {
  const router = useRouter();
  const token = useSearchParams().get("token") ?? "";
  const { data, error, loading } = useLoad<Preview>(() => api.checkLink(token), [token]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const join = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(null);
    try {
      const joined = await api.joinLink(token);
      emit("workspaces");
      emit("notifications");
      router.replace(`/space?id=${joined.workspace.id}`);
      toast(joined.already_member ? "이미 참여한 워크스페이스예요" : `‘${joined.workspace.name}’ 워크스페이스에 참여했어요`);
      if (!joined.already_member) burst();
    } catch (failure) {
      setFailed(say(failure));
      setBusy(false);
    }
  };

  return (
    <Page form>
      {loading && !data && !error ? (
        <div className="rounded-lg border border-line bg-surface shadow-soft p-8">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-4 h-9 w-64" />
          <Skeleton className="mt-3 h-4 w-48" />
        </div>
      ) : null}
      {error ? (
        <div role="alert" className="enter-fade flex flex-col items-start gap-4 rounded-lg border border-line bg-surface shadow-soft p-8">
          <Icon name="link" className="text-secondary" />
          <div>
            <h1 className="text-panel-title text-ink">들어갈 수 없는 링크예요</h1>
            <p className="mt-2 text-body text-secondary">{error}</p>
          </div>
          <Button variant="secondary" href="/">
            Home으로 가기
            <Icon name="arrowRight" size={18} />
          </Button>
        </div>
      ) : null}
      {data ? (
        <div className="enter-fade overflow-hidden rounded-lg border border-line bg-surface shadow-soft">
          <div aria-hidden="true" className="cover h-20" style={cover(data.id)} />
          <div className="flex flex-col gap-6 p-8">
            <div>
              <p className="text-label text-secondary">워크스페이스 초대</p>
              <h1 className="mt-2 text-page-title break-words text-ink">‘{data.name}’ 워크스페이스</h1>
              <p className="mt-2 text-body text-secondary">
                관리자 {data.manager?.name ?? ""}님 · 구성원 {data.member_count}명
              </p>
            </div>
            {data.already_member ? null : <p className="text-label font-normal text-secondary">참여하면 내 이름과 이메일이 이 워크스페이스 사람들에게 보여요</p>}
            {failed ? (
              <p role="alert" className="flex items-start gap-2 text-body text-danger">
                <Icon name="alert" size={20} className="shrink-0" />
                {failed}
              </p>
            ) : null}
            <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
              <Button variant="secondary" href="/" className="w-full md:w-auto">
                나중에 할게요
              </Button>
              {data.already_member ? (
                <Button variant="primary" href={`/space?id=${data.id}`} className="w-full md:w-auto">
                  워크스페이스로 가기
                  <Icon name="arrowRight" size={18} />
                </Button>
              ) : (
                <Button variant="primary" onClick={join} busy={busy} busyLabel="참여하는 중" className="w-full md:w-auto">
                  참여하기
                </Button>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </Page>
  );
}
