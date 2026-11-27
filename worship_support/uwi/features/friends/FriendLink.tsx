"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { api } from "@/lib/api";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Page from "@/ui/Page";
import Skeleton from "@/ui/Skeleton";
import { burst } from "@/ui/burst";
import { toast } from "@/ui/Toaster";
import useLoad from "@/ui/useLoad";

const states: Record<string, string> = {
  friend: "이미 친구예요",
  sent: "친구 요청을 보냈어요. 상대가 수락하면 친구가 돼요",
  received: "나에게 친구 요청을 보냈어요. 요청을 보내면 바로 친구가 돼요",
  blocked: "친구 요청을 보낼 수 없어요",
};

export default function FriendLink() {
  const token = useSearchParams().get("token") ?? "";
  const { data, error, reload } = useLoad(() => api.friendByLink(token, "check"), [token]);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  const request = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(null);
    try {
      const result = await api.friendByLink(token, "request");
      emit("friends");
      toast(result.result === "accepted" ? `${result.owner.name}님과 친구가 되었어요` : "친구 요청을 보냈어요");
      if (result.result === "accepted") burst();
      await reload();
    } catch (failure) {
      setFailed(say(failure));
    } finally {
      setBusy(false);
    }
  };

  const relation = data?.relation ?? "none";
  const can = data && !data.me && (relation === "none" || relation === "received");

  return (
    <Page form>
      {!data && !error ? (
        <div className="rounded-lg border border-line bg-canvas shadow-resting p-8">
          <Skeleton className="h-9 w-64" />
          <Skeleton className="mt-3 h-4 w-48" />
        </div>
      ) : null}
      {error ? (
        <div role="alert" className="enter-fade flex flex-col items-start gap-4 rounded-lg border border-line bg-canvas shadow-resting p-8">
          <Icon name="link" className="text-fg-muted" />
          <div>
            <h1 className="text-title-medium text-fg">쓸 수 없는 친구 링크예요</h1>
            <p className="mt-2 text-body text-fg-muted">링크를 보낸 사람에게 새 링크를 받아 주세요</p>
          </div>
          <Button variant="secondary" href="/friends">
            친구 목록으로 가기
            <Icon name="arrowRight" size={18} />
          </Button>
        </div>
      ) : null}
      {data ? (
        <div className="enter-fade flex flex-col gap-6 rounded-lg border border-line bg-canvas shadow-resting p-8">
          <div>
            <Avatar size={56} className="mb-4" />
            <p className="text-body-strong text-fg-muted">친구 링크</p>
            <h1 className="mt-2 text-title-medium break-words text-fg">{data.me ? "내 친구 링크예요" : `${data.owner.name}님`}</h1>
            <p className="mt-2 text-body text-fg-muted">{data.me ? "이 링크를 친구에게 보내 주세요" : states[relation] ?? "요청을 보내고 상대가 수락하면 서로 친구가 돼요"}</p>
          </div>
          {failed ? (
            <p role="alert" className="flex items-start gap-2 text-body text-fg-danger">
              <Icon name="alert" size={20} className="shrink-0" />
              {failed}
            </p>
          ) : null}
          <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">
            <Button variant="secondary" href="/friends" className="w-full md:w-auto">
              친구 목록으로 가기
              <Icon name="arrowRight" size={18} />
            </Button>
            {can ? (
              <Button variant="primary" onClick={request} busy={busy} busyLabel="보내는 중" className="w-full md:w-auto">
                친구 요청 보내기
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </Page>
  );
}
