"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import Unavailable from "@/features/space/Unavailable";
import { api, type Group, type Member, type SpaceDetail } from "@/lib/api";
import { cx } from "@/lib/cx";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import { duplicated } from "@/lib/names";
import Button from "@/ui/Button";
import Check from "@/ui/Check";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import LeaveGuard from "@/ui/LeaveGuard";
import ListRow, { Name } from "@/ui/ListRow";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import Popup, { type Confirm } from "@/ui/Popup";
import SectionHead from "@/ui/SectionHead";
import { RowSkeleton } from "@/ui/Skeleton";
import { Blocked } from "@/ui/State";
import { Empty } from "@/ui/State";
import Surface from "@/ui/Surface";
import TextInput from "@/ui/TextInput";
import useLoad from "@/ui/useLoad";
import InlineMessage from "@/ui/InlineMessage";
import { flash } from "@/lib/flash";
import { announce } from "@/ui/Announcer";

type Data = { space: SpaceDetail; groups: Group[]; members: Member[] };

export default function Settings() {
  const router = useRouter();
  const id = useSearchParams().get("id") ?? "";
  const { data, error, loading, reload } = useLoad<Data>(async () => {
    const [space, groups, members] = await Promise.all([api.workspace(id), api.groups(id), api.members(id)]);
    return { space, groups, members };
  }, [id]);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [groupOpen, setGroupOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupError, setGroupError] = useState<string | null>(null);
  const [groupBusy, setGroupBusy] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [successor, setSuccessor] = useState<Member | null>(null);
  const [closeOpen, setCloseOpen] = useState(false);
  const [confirmName, setConfirmName] = useState("");
  const [closeError, setCloseError] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [saved, setSaved] = useState(false);
  const [unchanged, setUnchanged] = useState(false);
  const [transferError, setTransferError] = useState<string | null>(null);

  useEffect(() => {
    if (data) setName(data.space.name);
  }, [data]);

  if (error && !data) {
    return (
      <Page>
        <Unavailable message={error} onRetry={reload} />
      </Page>
    );
  }

  if (data && data.space.role !== "MANAGER") {
    return (
      <Page form>
        <PageHeader title="워크스페이스 설정" />
        <div role="alert" className="flex flex-col items-start gap-4 rounded-md border border-line bg-canvas px-6 py-6">
          <p className="text-body text-fg">워크스페이스 관리자만 설정을 바꿀 수 있어요</p>
          <Button variant="default" href={`/space/participation?id=${id}`}>
            내 참여 설정으로 가기
            <Icon name="arrowRight" size={18} />
          </Button>
        </div>
      </Page>
    );
  }

  const original = data?.space.name ?? "";
  const dirty = Boolean(data) && name.trim() !== original;
  const others = (data?.members ?? []).filter((member) => !member.me);
  const dup = duplicated(others.map((member) => member.person));

  const save = () => {
    if (!data) return;
    if (!dirty) {
      setUnchanged(true);
      return;
    }
    if (!name.trim()) {
      setNameError("워크스페이스 이름을 입력해 주세요");
      return;
    }
    setConfirm({
      title: "변경사항을 저장할까요?",
      detail: `이름: ‘${original}’ → ‘${name.trim()}’`,
      action: "저장",
      busyAction: "저장하는 중",
      run: async () => {
        try {
          await api.renameWorkspace(id, name.trim());
        } catch (failure) {
          setNameError(say(failure));
          return;
        }
        setNameError(null);
        setSaved(true);
        emit("workspaces");
        await reload();
      },
    });
  };

  const createGroup = async () => {
    if (groupBusy) return;
    if (!groupName.trim()) {
      setGroupError("그룹 이름을 입력해 주세요");
      return;
    }
    setGroupBusy(true);
    try {
      await api.createGroup(id, groupName.trim());
      setGroupOpen(false);
      announce("그룹을 만들었어요");
      await reload();
    } catch (failure) {
      setGroupError(say(failure));
    } finally {
      setGroupBusy(false);
    }
  };

  const transfer = () => {
    if (!data) return;
    if (!successor) {
      setTransferError("새 관리자를 골라 주세요");
      return;
    }
    setTransferOpen(false);
    setConfirm({
      title: `${successor.person?.name ?? ""}님에게 관리자를 넘길까요?`,
      detail: `‘${data.space.name}’ · 넘기면 나는 일반 구성원이 되고 이 설정을 바꿀 수 없어요`,
      action: "관리자 넘기기",
      busyAction: "넘기는 중",
      danger: true,
      run: async () => {
        await api.transfer(id, successor.id);
        emit("workspaces");
        flash(`${successor.person?.name ?? ""}님이 관리자가 되었어요`, "success", "/space");
        router.replace(`/space?id=${id}`);
      },
    });
  };

  const close = async () => {
    if (!data || closing) return;
    if (confirmName.trim() !== data.space.name) {
      setCloseError("워크스페이스 이름이 맞지 않아요");
      return;
    }
    setClosing(true);
    setCloseError(null);
    try {
      await api.closeWorkspace(id, confirmName.trim());
      window.localStorage.removeItem("worship:last-space");
      emit("workspaces");
      router.replace("/");
      flash(`‘${data.space.name}’ 워크스페이스를 삭제했어요`, "success", "/");
    } catch (failure) {
      setCloseError(say(failure));
    } finally {
      setClosing(false);
    }
  };

  return (
    <Page form>
      <PageHeader title="워크스페이스 설정" />
      {loading && !data ? <RowSkeleton rows={4} /> : null}
      {data ? (
        <div className="enter-fade flex flex-col gap-10">
          <section aria-labelledby="basic-info">
            <SectionHead id="basic-info" title="기본 정보" className="mb-3" />
            <div className={cx("flex flex-col gap-6 rounded-md border bg-canvas p-6 transition-colors duration-(--motion-duration-micro)", dirty ? "border-line-accent" : "border-line")}>
              <TextInput
                label="이름"
                required
                value={name}
                onChange={(value) => {
                  setName(value);
                  setNameError(null);
                  setSaved(false);
                  setUnchanged(false);
                }}
                maxLength={20}
                hint="20자까지 쓸 수 있어요"
                error={nameError}
                name="workspace-name"
              />
              <div>
                <p className="mb-2 text-body-strong text-fg">배너</p>
                <div aria-hidden="true" className="relative h-banner-mobile overflow-hidden rounded-md border border-line bg-wash">
                  <div className="absolute inset-y-0 right-0 w-1/2 bg-vivid opacity-80 [mask-image:linear-gradient(to_left,black,transparent)]" />
                </div>
                <div className="mt-2">
                  <Blocked text="배너 이미지 변경" />
                </div>
              </div>
              <div>
                <TextInput label="소개글" value="" onChange={() => undefined} multiline disabled placeholder="워크스페이스 소개" name="workspace-description" />
                <div className="mt-2">
                  <Blocked text="소개글 저장" />
                </div>
              </div>
              <div className="flex flex-col items-stretch gap-3 border-t border-line pt-6 md:flex-row md:items-center">
                <Button variant="primary" onClick={save} className="w-full md:w-auto">
                  변경사항 저장
                </Button>
                {dirty ? (
                  <Button variant="default" onClick={() => { setName(original); setNameError(null); }} className="w-full md:w-auto">
                    되돌리기
                  </Button>
                ) : null}
{dirty ? <p className="text-body text-fg-muted md:ml-2">저장하지 않은 변경사항이 있어요</p> : saved ? <InlineMessage className="md:ml-2">저장했어요</InlineMessage> : unchanged ? <InlineMessage tone="unavailable" className="md:ml-2">바뀐 내용이 없어요</InlineMessage> : null}
              </div>
            </div>
          </section>

          <section aria-labelledby="groups">
            <SectionHead
              id="groups"
              title="그룹"
              count={data.groups.length}
              trailing={
                <Button variant="invisible" size="small" onClick={() => { setGroupName(""); setGroupError(null); setGroupOpen(true); }}>
                  <Icon name="plus" size={20} />새 그룹
                </Button>
              }
              className="mb-3"
            />
            {data.groups.length === 0 ? (
              <Empty text="아직 그룹이 없어요" />
            ) : (
              <Surface list>
                {data.groups.map((group) => (
                  <ListRow key={group.id} title={group.name} meta={`${group.member_count}명`} />
                ))}
              </Surface>
            )}
          </section>

          <section aria-labelledby="management">
            <SectionHead id="management" title="관리" className="mb-3" />
            <Surface list>
              <ListRow
                onClick={() => {
                  setSuccessor(null);
                  setTransferOpen(true);
                }}
                leading={<Icon name="swap" size={20} />}
                title="관리자 넘기기"
                meta="넘기면 나는 일반 구성원이 돼요"
              />
              <ListRow href={`/space/participation?id=${id}`} leading={<Icon name="userCheck" size={20} />} title="내 참여 설정" meta="이 워크스페이스에서의 내 참여 상태" />
            </Surface>
          </section>

          <section aria-labelledby="danger-zone" className="border-t border-line pt-8">
            <h2 id="danger-zone" className="text-title-small text-fg">
              워크스페이스 삭제
            </h2>
            <p className="mt-1 text-body text-fg-muted">구성원 모두가 더 이상 이 워크스페이스를 볼 수 없게 돼요</p>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmName("");
                setCloseError(null);
                setCloseOpen(true);
              }}
              className="mt-3"
            >
              워크스페이스 삭제
            </Button>
          </section>
        </div>
      ) : null}

      <LeaveGuard dirty={dirty} fallback={`/space?id=${id}`} />

      <Dialog
        open={groupOpen}
        onClose={() => setGroupOpen(false)}
        busy={groupBusy}
        title="새 그룹"
        description={data ? `‘${data.space.name}’ 워크스페이스` : undefined}
        footer={
          <>
            <Button variant="default" onClick={() => setGroupOpen(false)} disabled={groupBusy} className="w-full md:w-auto">
              취소
            </Button>
            <Button variant="primary" onClick={createGroup} busy={groupBusy} busyLabel="만드는 중" className="w-full md:w-auto">
              만들기
            </Button>
          </>
        }
      >
        <TextInput required label="그룹 이름" value={groupName} onChange={(value) => { setGroupName(value); setGroupError(null); }} placeholder="예: 보컬" maxLength={50} error={groupError} autoFocus onEnter={createGroup} name="group-name" />
      </Dialog>

      <Dialog
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="관리자 넘기기"
        description="새 관리자를 골라 주세요"
        footer={
          <>
            <Button variant="default" onClick={() => setTransferOpen(false)} className="w-full md:w-auto">
              취소
            </Button>
            <Button variant="primary" onClick={transfer} className="w-full md:w-auto">
              넘기기
            </Button>
          </>
        }
      >
        {others.length === 0 ? <p className="text-body text-fg-muted">넘길 수 있는 구성원이 없어요</p> : null}
        {transferError ? <InlineMessage tone="critical" className="mb-3">{transferError}</InlineMessage> : null}
        {others.length > 0 ? (
          <ul role="radiogroup" aria-label="새 관리자" className="overflow-hidden rounded-md border border-line divide-y divide-line">
            {others.map((member) => (
              <li key={member.id}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={successor?.id === member.id}
                  onClick={() => {
                    setSuccessor(member);
                    setTransferError(null);
                  }}
                  className="flex min-h-control w-full items-center gap-3 px-4 py-2 text-left transition-colors duration-(--motion-duration-micro) hover:bg-transparent-hover"
                >
                  <span className="flex min-w-0 flex-1 items-center gap-2 text-body text-fg">
                    <Name name={member.person?.name ?? ""} email={member.person?.email} duplicate={dup.has(member.person?.name ?? "")} />
                  </span>
                  <Check radio checked={successor?.id === member.id} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </Dialog>

      <Dialog
        open={closeOpen}
        onClose={() => setCloseOpen(false)}
        busy={closing}
        title={data ? `‘${data.space.name}’ 워크스페이스를 삭제할까요?` : "워크스페이스 삭제"}
        footer={
          <>
            <Button variant="default" onClick={() => setCloseOpen(false)} disabled={closing} className="w-full md:w-auto">
              취소
            </Button>
            <Button variant="danger" onClick={close} busy={closing} busyLabel="삭제하는 중" className="w-full md:w-auto">
              삭제
            </Button>
          </>
        }
      >
        <ul className="mb-4 flex list-disc flex-col gap-1 pl-5 text-body text-fg-muted">
          <li>구성원 {data?.space.member_count ?? 0}명이 더 이상 이 워크스페이스를 볼 수 없어요</li>
          <li>보낸 초대와 초대 링크는 쓸 수 없게 돼요</li>
          <li>구성원에게 삭제 알림이 가요</li>
        </ul>
        <TextInput
          label="워크스페이스 이름"
          required
          hint="삭제를 확인하려면 이름을 그대로 입력해 주세요"
          value={confirmName}
          onChange={(value) => {
            setConfirmName(value);
            setCloseError(null);
          }}
          placeholder={data?.space.name}
          error={closeError}
          name="confirm-name"
        />
      </Dialog>
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </Page>
  );
}
