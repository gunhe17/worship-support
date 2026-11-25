"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import Unavailable from "@/features/space/Unavailable";
import { api, type Member, type SpaceDetail } from "@/lib/api";
import { emit } from "@/lib/events";
import { day } from "@/lib/time";
import AdminBadge from "@/ui/AdminBadge";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import Popup, { type Confirm } from "@/ui/Popup";
import SectionHead from "@/ui/SectionHead";
import { RowSkeleton } from "@/ui/Skeleton";
import { toast } from "@/ui/Toaster";
import useLoad from "@/ui/useLoad";

type Data = { space: SpaceDetail; me: Member | null };

export default function Participation() {
  const router = useRouter();
  const id = useSearchParams().get("id") ?? "";
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const { data, error, loading, reload } = useLoad<Data>(async () => {
    const [space, members] = await Promise.all([api.workspace(id), api.members(id)]);
    return { space, me: members.find((member) => member.me) ?? null };
  }, [id]);

  if (error && !data) {
    return (
      <Page>
        <Unavailable message={error} onRetry={reload} />
      </Page>
    );
  }

  const space = data?.space;
  const manager = space?.role === "MANAGER";
  const leave = () =>
    space &&
    setConfirm({
      title: `‘${space.name}’ 워크스페이스에서 나갈까요?`,
      detail: "다시 들어오려면 초대를 받아야 해요",
      action: "나가기",
      busyAction: "나가는 중",
      danger: true,
      run: async () => {
        await api.leave(space.id);
        window.localStorage.removeItem("worship:last-space");
        emit("workspaces");
        emit("notifications");
        router.replace("/");
        toast(`‘${space.name}’ 워크스페이스에서 나갔어요`);
      },
    });

  return (
    <Page form>
      <PageHeader title="내 참여 설정" back={manager ? { href: `/space/settings?id=${id}`, label: "워크스페이스 설정" } : undefined} />
      {loading && !data ? <RowSkeleton rows={3} /> : null}
      {space ? (
        <div className="enter-fade flex flex-col gap-10">
          <section aria-labelledby="participation-info">
            <SectionHead id="participation-info" title="참여 정보" className="mb-3" />
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 rounded-md border border-line bg-surface shadow-soft p-6 text-body">
              <dt className="text-secondary">워크스페이스</dt>
              <dd className="min-w-0 break-words text-ink">{space.name}</dd>
              <dt className="text-secondary">내 역할</dt>
              <dd className="flex items-center gap-2 text-ink">
                {manager ? (
                  <>
                    <AdminBadge />
                    관리자
                  </>
                ) : (
                  "구성원"
                )}
              </dd>
              {data?.me?.joined_at ? (
                <>
                  <dt className="text-secondary">참여</dt>
                  <dd className="text-ink">{day(data.me.joined_at)}</dd>
                </>
              ) : null}
            </dl>
          </section>

          <section aria-labelledby="leave" className="border-t border-line pt-8">
            <h2 id="leave" className="text-section text-ink">
              워크스페이스 나가기
            </h2>
            {manager ? (
              <>
                <p className="mt-1 text-body text-secondary">관리자는 다른 구성원에게 관리자를 넘긴 뒤에 나갈 수 있어요</p>
                <Button variant="secondary" href={`/space/settings?id=${id}`} className="mt-4">
                  관리자 넘기기로 가기
                  <Icon name="arrowRight" size={18} />
                </Button>
              </>
            ) : (
              <>
                <p className="mt-1 text-body text-secondary">나가면 이 워크스페이스의 문서와 구성원을 볼 수 없어요</p>
                <Button variant="dangerQuiet" onClick={leave} className="mt-3 -ml-4">
                  워크스페이스 나가기
                </Button>
              </>
            )}
          </section>
        </div>
      ) : null}
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </Page>
  );
}
