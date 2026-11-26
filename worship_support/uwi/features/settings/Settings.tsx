"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import DevTools from "@/features/settings/DevTools";
import { useShell } from "@/features/shell/ShellContext";
import { api, type Device, type Me as MeData } from "@/lib/api";
import { say } from "@/lib/messages";
import { ago } from "@/lib/time";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import Page from "@/ui/Page";
import ThemePicker from "@/features/settings/ThemePicker";
import PageHeader from "@/ui/PageHeader";
import Popup, { type Confirm } from "@/ui/Popup";
import SectionHead from "@/ui/SectionHead";
import Skeleton, { RowSkeleton } from "@/ui/Skeleton";
import { Blocked, Failed } from "@/ui/State";
import Surface from "@/ui/Surface";
import TextInput from "@/ui/TextInput";
import { toast } from "@/ui/Toaster";
import useLoad from "@/ui/useLoad";

const providers: Record<string, string> = { GOOGLE: "Google", KAKAO: "카카오", APPLE: "Apple" };

export default function Settings() {
  const router = useRouter();
  const { develop } = useShell();
  const { data, error, loading, reload } = useLoad<MeData>(() => api.me());
  const devices = useLoad<Device[]>(() => api.devices());
  const [renaming, setRenaming] = useState(false);
  const [allDevices, setAllDevices] = useState(false);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);

  const saveName = async () => {
    if (saving) return;
    if (!name.trim()) {
      setNameError("이름을 입력해 주세요");
      return;
    }
    setSaving(true);
    try {
      await api.rename(name.trim());
      setRenaming(false);
      toast("이름을 바꿨어요");
      await reload();
    } catch (failure) {
      setNameError(say(failure));
    } finally {
      setSaving(false);
    }
  };

  const revoke = (device: Device) =>
    setConfirm({
      title: "이 기기에서 로그아웃할까요?",
      detail: `${label(device.device_label)} · 마지막 사용 ${ago(device.last_used_at)}`,
      action: "로그아웃",
      busyAction: "로그아웃하는 중",
      danger: true,
      run: async () => {
        await api.revokeDevice(device.id);
        toast("그 기기에서 로그아웃했어요");
        await devices.reload();
      },
    });

  return (
    <Page form>
      <PageHeader title="설정" description="계정과 서비스 사용 방식을 여기서 바꿔요" />
      {error && !data ? <Failed message={error} onRetry={reload} /> : null}
      <div className="flex flex-col gap-10">
        <section aria-labelledby="profile">
          <SectionHead
            id="profile"
            title="프로필"
            trailing={
              <Button
                variant="quiet"
                size="compact"
                disabled={!data}
                onClick={() => {
                  setName(data?.name ?? "");
                  setNameError(null);
                  setRenaming(true);
                }}
              >
                <Icon name="pencil" size={20} />
                이름 바꾸기
              </Button>
            }
            className="mb-3"
          />
          <div className="flex items-center gap-5 rounded-md border border-line bg-surface p-6 shadow-soft">
          {data ? <Avatar size={56} /> : <Skeleton className="size-14 rounded-full" />}
          <dl className="grid min-w-0 flex-1 grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-body">
            <dt className="text-secondary">이름</dt>
            <dd className="min-w-0 break-words text-ink">{loading && !data ? <Skeleton className="h-5 w-24" /> : data?.name}</dd>
            <dt className="text-secondary">이메일</dt>
            <dd className="min-w-0 break-all text-ink">{loading && !data ? <Skeleton className="h-5 w-40" /> : data?.email ?? "없음"}</dd>
          </dl>
          </div>
        </section>

        <section aria-labelledby="accounts">
          <SectionHead id="accounts" title="연결된 계정" className="mb-3" />
          {data ? (
            <Surface list>
              {data.social_accounts.map((account) => (
                <div key={account.id} className="flex min-h-row flex-col justify-center px-4 py-3">
                  <p className="text-body-strong text-ink">{providers[account.provider] ?? account.provider}</p>
                  <p className="text-label font-normal break-all text-secondary">{account.email ?? "이메일 없음"}</p>
                </div>
              ))}
            </Surface>
          ) : (
            <RowSkeleton rows={1} />
          )}
          <div className="mt-2">
            <Blocked text="다른 로그인 수단 연결·해제" />
          </div>
        </section>

        <section aria-labelledby="devices">
          <SectionHead id="devices" title="로그인된 기기" count={devices.data?.length} className="mb-1" />
          <p className="mb-3 text-label font-normal text-secondary">7일 동안 쓰지 않으면 로그아웃돼요</p>
          {devices.loading && !devices.data ? <RowSkeleton rows={2} /> : null}
          {devices.error && !devices.data ? <Failed message={devices.error} onRetry={devices.reload} /> : null}
          {devices.data ? (
            <Surface list>
              {(allDevices ? devices.data : devices.data.slice(0, 5)).map((device) => (
                <div key={device.id} className="flex items-center gap-4 px-4 py-3">
                  <Icon name="phone" size={20} className="shrink-0 text-secondary" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-strong text-ink">{label(device.device_label)}</p>
                    <p className="text-label font-normal text-secondary">{device.current ? "지금 이 기기" : `마지막 사용 ${ago(device.last_used_at)}`}</p>
                  </div>
                  {device.current ? null : (
                    <Button variant="quiet" size="compact" onClick={() => revoke(device)}>
                      로그아웃
                    </Button>
                  )}
                </div>
              ))}
            </Surface>
          ) : null}
          {devices.data && devices.data.length > 5 ? (
            <Button variant="quiet" size="compact" className="mt-2 -ml-2" onClick={() => setAllDevices((open) => !open)}>
              <Icon name="chevronDown" size={18} className={allDevices ? "rotate-180" : undefined} />
              {allDevices ? "접기" : `전체 ${devices.data.length}대 보기`}
            </Button>
          ) : null}
        </section>

        <section aria-labelledby="theme">
          <SectionHead id="theme" title="화면 테마" className="mb-3" />
          <ThemePicker labelledBy="theme" />
        </section>

        <section aria-labelledby="notify">
          <SectionHead id="notify" title="알림" className="mb-3" />
          <Blocked text="알림 받을 종류 고르기" />
        </section>

        <section aria-labelledby="account-danger" className="border-t border-line pt-8">
          <h2 id="account-danger" className="text-section text-ink">
            로그아웃과 탈퇴
          </h2>
          <div className="mt-3 flex flex-col items-start gap-1">
            <Button
              variant="dangerQuiet"
              onClick={() =>
                setConfirm({
                  title: "로그아웃할까요?",
                  action: "로그아웃",
                  busyAction: "로그아웃하는 중",
                  danger: true,
                  run: async () => {
                    await api.logout();
                    router.replace("/login");
                  },
                })
              }
              className="-ml-4"
            >
              로그아웃
            </Button>
            <Button
              variant="dangerQuiet"
              onClick={() =>
                setConfirm({
                  title: "탈퇴할까요?",
                  detail: "모든 워크스페이스에서 나가고 친구 관계가 끝나요. 되돌릴 수 없어요",
                  action: "탈퇴",
                  busyAction: "탈퇴하는 중",
                  danger: true,
                  run: async () => {
                    await api.withdraw();
                    router.replace("/login");
                  },
                })
              }
              className="-ml-4"
            >
              탈퇴하기
            </Button>
          </div>
        </section>

        {develop ? <DevTools email={data?.email ?? null} /> : null}
      </div>

      <Dialog
        open={renaming}
        onClose={() => setRenaming(false)}
        busy={saving}
        title="이름 바꾸기"
        description="다른 사람이 알아볼 수 있는 이름을 써 주세요"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRenaming(false)} disabled={saving} className="w-full md:w-auto">
              취소
            </Button>
            <Button variant="primary" onClick={saveName} busy={saving} busyLabel="저장하는 중" className="w-full md:w-auto">
              저장
            </Button>
          </>
        }
      >
        <TextInput label="이름" value={name} onChange={(value) => { setName(value); setNameError(null); }} maxLength={30} error={nameError} autoFocus onEnter={saveName} name="person-name" />
      </Dialog>
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </Page>
  );
}

function label(agent: string | null): string {
  if (!agent) return "알 수 없는 기기";
  if (/iPhone/.test(agent)) return "iPhone";
  if (/iPad/.test(agent)) return "iPad";
  if (/Android/.test(agent)) return "Android 휴대폰";
  if (/Macintosh/.test(agent)) return "Mac";
  if (/Windows/.test(agent)) return "Windows PC";
  return agent.slice(0, 40);
}
