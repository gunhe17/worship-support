"use client";

import { useEffect, useRef, useState } from "react";

import { say } from "@/lib/messages";
import Button from "@/ui/Button";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";

export type Confirm = {
  title: string;
  detail?: string;
  action: string;
  busyAction?: string;
  cancel?: string;
  danger?: boolean;
  run: () => Promise<void>;
};

export default function Popup({ confirm, onClose }: { confirm: Confirm | null; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const last = useRef<Confirm | null>(confirm);
  if (confirm) last.current = confirm;
  const content = confirm ?? last.current;

  useEffect(() => {
    if (confirm) setError(null);
  }, [confirm]);

  const run = async () => {
    if (!content || busy) return;
    setBusy(true);
    setError(null);
    try {
      await content.run();
      onClose();
    } catch (failure) {
      setError(say(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={confirm !== null}
      onClose={onClose}
      title={content?.title ?? ""}
      description={content?.detail}
      busy={busy}
      alert
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy} className="w-full md:w-auto" autoFocus={content?.danger}>
            {content?.cancel ?? "취소"}
          </Button>
          <Button
            variant={content?.danger ? "danger" : "primary"}
            onClick={run}
            busy={busy}
            busyLabel={content?.busyAction ?? "처리하는 중"}
            className="w-full md:w-auto"
            autoFocus={!content?.danger}
          >
            {content?.action}
          </Button>
        </>
      }
    >
      {error ? (
        <p role="alert" className="flex items-start gap-2 text-body text-fg-danger">
          <Icon name="alert" size={20} className="shrink-0" />
          {error}
        </p>
      ) : null}
    </Dialog>
  );
}
