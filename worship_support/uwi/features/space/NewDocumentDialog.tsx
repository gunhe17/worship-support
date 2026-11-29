"use client";

import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import { say } from "@/lib/messages";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import TextInput from "@/ui/TextInput";
import { announce } from "@/ui/Announcer";

export default function NewDocumentDialog({
  open,
  onClose,
  workspace,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  workspace: { id: string; name: string };
  onCreated: (id: string) => void;
}) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setName("");
    setError(null);
  }, [open]);

  const create = async () => {
    if (busy) return;
    if (!name.trim()) {
      setError("문서 이름을 입력해 주세요");
      return;
    }
    setBusy(true);
    try {
      const made = await api.createDocument(workspace.id, name.trim());
      announce(`‘${made.name}’ 문서를 만들었어요`);
      onCreated(made.id);
      onClose();
    } catch (failure) {
      setError(say(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      busy={busy}
      title="새 문서"
      description={`‘${workspace.name}’ 워크스페이스`}
      footer={
        <>
          <Button variant="default" onClick={onClose} disabled={busy} className="w-full md:w-auto">
            취소
          </Button>
          <Button variant="primary" onClick={create} busy={busy} busyLabel="만드는 중" className="w-full md:w-auto">
            만들기
          </Button>
        </>
      }
    >
      <TextInput
        label="문서 이름"
        required
        value={name}
        onChange={(value) => {
          setName(value);
          setError(null);
        }}
        placeholder="예: 11월 30일 주일 콘티"
        maxLength={50}
        hint="50자까지 쓸 수 있어요"
        error={error}
        autoFocus
        onEnter={create}
        name="doc-name"
      />
    </Dialog>
  );
}
