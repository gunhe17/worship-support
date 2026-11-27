"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import InvitePanel from "@/features/space/InvitePanel";
import Unavailable from "@/features/space/Unavailable";
import { api, type Invites, type Member, type SpaceDetail } from "@/lib/api";
import { cx } from "@/lib/cx";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import { day } from "@/lib/time";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import { RowSkeleton } from "@/ui/Skeleton";
import Surface from "@/ui/Surface";
import TextInput from "@/ui/TextInput";
import useLoad from "@/ui/useLoad";
import { burst } from "@/ui/burst";

export default function NewSpace() {
  const created = useSearchParams().get("created");
  return (
    <Page form>
      <PageHeader title="새 워크스페이스" />
      <Stepper step={created ? 2 : 1} />
      {created ? <InviteStep key={created} id={created} /> : <NameStep />}
    </Page>
  );
}

function Stepper({ step }: { step: 1 | 2 }) {
  const steps = ["이름 정하기", "함께할 사람 초대"];
  return (
    <div className="mb-8">
      <p className="mb-3 text-body-strong text-fg-muted">
        {step}/2 · {steps[step - 1]}
      </p>
      <ol aria-label="만들기 단계" className="grid grid-cols-2 gap-2">
        {steps.map((label, index) => {
          const number = index + 1;
          const state = number < step ? "done" : number === step ? "current" : "next";
          return (
            <li key={label} aria-current={state === "current" ? "step" : undefined} className="flex flex-col gap-2">
              <span className={cx("h-1 rounded-full transition-colors duration-(--motion-duration-medium)", state === "next" ? "bg-line" : "bg-accent")} />
              <span className={cx("flex items-center gap-1 text-body-strong", state === "next" ? "font-normal text-fg-muted" : "text-fg")}>
                {state === "done" ? <Icon name="check" size={16} className="text-fg-accent" /> : null}
                {label}
                <span className="sr-only">{state === "done" ? " (완료)" : state === "current" ? " (지금 단계)" : ""}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function NameStep() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    if (!name.trim()) {
      setError("워크스페이스 이름을 입력해 주세요");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const made = await api.createWorkspace(name.trim());
      burst();
      emit("workspaces");
      router.replace(`/new-space?created=${made.id}`);
    } catch (failure) {
      setError(say(failure));
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 rounded-md border border-line bg-canvas shadow-resting p-6">
      <TextInput
        label="워크스페이스 이름"
        value={name}
        onChange={(value) => {
          setName(value);
          setError(null);
        }}
        placeholder="예: 청년부 찬양팀"
        maxLength={20}
        hint="20자까지 쓸 수 있어요. 만든 사람이 관리자가 돼요"
        error={error}
        autoFocus
        onEnter={submit}
        name="space-name"
      />
      <div className="flex flex-col-reverse gap-2 border-t border-line pt-6 md:flex-row md:justify-end">
        <Button variant="secondary" href="/" className="w-full md:w-auto">
          취소
        </Button>
        <Button variant="primary" onClick={submit} busy={busy} busyLabel="만드는 중" className="w-full md:w-auto">
          만들기
        </Button>
      </div>
    </div>
  );
}

type Data = { space: SpaceDetail; members: Member[]; invites: Invites };

function InviteStep({ id }: { id: string }) {
  const router = useRouter();
  const { data, error, loading, reload } = useLoad<Data>(async () => {
    const [space, members, invites] = await Promise.all([api.workspace(id), api.members(id), api.invites(id)]);
    return { space, members, invites };
  }, [id]);

  if (error && !data) return <Unavailable message={error} onRetry={reload} />;
  if (loading && !data) return <RowSkeleton rows={3} />;
  if (!data) return null;

  const finish = () => router.replace(`/space?id=${id}&created=1`);
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-title-small text-fg">‘{data.space.name}’에 함께할 사람을 초대해요</h2>
        <p className="mt-1 text-body text-fg-muted">지금 하지 않아도 돼요. 나중에 구성원 화면에서 언제든 초대할 수 있어요</p>
      </div>

      <div className="rounded-md border border-line bg-canvas shadow-resting p-6">
        <InvitePanel
          workspace={{ id, name: data.space.name }}
          members={data.members}
          sent={data.invites.sent}
          linkEnabled={data.invites.link_enabled}
          onChanged={() => void reload()}
        />
      </div>

      {data.invites.sent.length > 0 ? (
        <section aria-labelledby="sent-now">
          <h2 id="sent-now" className="mb-3 text-title-small text-fg">
            보낸 초대 <span className="ml-2 text-body-strong font-semibold text-fg-muted">{data.invites.sent.length}</span>
          </h2>
          <Surface list>
            {data.invites.sent.map((row) => (
              <div key={row.id} className="enter-rise flex items-center gap-3 px-4 py-3">
                <Icon name={row.kind === "email" ? "mail" : "people"} size={20} className="shrink-0 text-fg-muted" />
                <span className="min-w-0 flex-1 truncate text-body text-fg">{row.email ?? row.person?.name ?? ""}</span>
                <span className="text-body text-fg-muted">{day(row.expires_at)}까지</span>
              </div>
            ))}
          </Surface>
        </section>
      ) : null}

      <div className="flex flex-col gap-2 border-t border-line pt-6 md:flex-row md:justify-end">
        {data.invites.sent.length > 0 ? (
          <Button variant="primary" onClick={finish} className="w-full md:w-auto">
            완료
          </Button>
        ) : (
          <Button variant="secondary" onClick={finish} className="w-full md:w-auto">
            나중에 초대할게요
          </Button>
        )}
      </div>
    </div>
  );
}
