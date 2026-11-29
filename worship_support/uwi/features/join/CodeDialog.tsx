"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { api, type Preview } from "@/lib/api";
import { emit } from "@/lib/events";
import { say } from "@/lib/messages";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import TextInput from "@/ui/TextInput";
import { burst } from "@/ui/burst";
import { announce } from "@/ui/Announcer";

export default function CodeDialog({ open, onClose, initial }: { open: boolean; onClose: () => void; initial?: string | null }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);

  useEffect(() => {
    if (!open) return;
    setCode(initial ?? "");
    setError(null);
    setPreview(null);
  }, [open, initial]);

  const go = (workspaceId: string, text: string) => {
    emit("workspaces");
    emit("notifications");
    onClose();
    router.push(`/space?id=${workspaceId}`);
    announce(text);
  };

  const check = async () => {
    if (!/^\d{6}$/.test(code)) {
      setError("6자리 숫자를 입력해 주세요");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const found = await api.checkCode(code);
      if (found.already_member) go(found.id, "이미 참여한 워크스페이스예요");
      else setPreview(found);
    } catch (failure) {
      setError(say(failure));
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    setBusy(true);
    setError(null);
    try {
      const joined = await api.joinCode(code);
      go(joined.workspace.id, joined.already_member ? "이미 참여한 워크스페이스예요" : `‘${joined.workspace.name}’ 워크스페이스에 참여했어요`);
      if (!joined.already_member) burst();
    } catch (failure) {
      setError(say(failure));
    } finally {
      setBusy(false);
    }
  };

  if (preview) {
    return (
      <Dialog
        open={open}
        onClose={onClose}
        busy={busy}
        title={`‘${preview.name}’ 워크스페이스에 참여할까요?`}
        description={`관리자 ${preview.manager?.name ?? ""}님 · 구성원 ${preview.member_count}명`}
        footer={
          <>
            <Button variant="default" onClick={() => setPreview(null)} disabled={busy} className="w-full md:w-auto">
              코드 다시 입력
            </Button>
            <Button variant="primary" onClick={join} busy={busy} busyLabel="참여하는 중" className="w-full md:w-auto" autoFocus>
              참여하기
            </Button>
          </>
        }
      >
        <p className="text-body text-fg-muted">참여하면 내 이름과 이메일이 이 워크스페이스 사람들에게 보여요</p>
        {error ? (
          <p role="alert" className="mt-3 text-body text-fg-danger">
            {error}
          </p>
        ) : null}
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      busy={busy}
      title="초대 코드로 참여"
      description="초대 메일에 있는 6자리 숫자를 입력해 주세요"
      footer={
        <>
          <Button variant="default" onClick={onClose} disabled={busy} className="w-full md:w-auto">
            취소
          </Button>
          <Button variant="primary" onClick={check} busy={busy} busyLabel="확인하는 중" className="w-full md:w-auto">
            확인
          </Button>
        </>
      }
    >
      <TextInput required label="초대 코드" labelHidden value={code} onChange={(value) => { setCode(value); setError(null); }} code placeholder="000000" error={error} autoFocus onEnter={check} name="code" />
    </Dialog>
  );
}
