"use client";

import { useEffect, useRef, useState } from "react";

import { say } from "@/lib/messages";
import { cx } from "@/lib/cx";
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
      busy={busy}
      alert
      small
      footer={
        <>
          <Button variant="default" onClick={onClose} disabled={busy} autoFocus={content?.danger}>
            {content?.cancel ?? "취소"}
          </Button>
          <Button
            variant={content?.danger ? "danger" : "default"}
            onClick={run}
            busy={busy}
            busyLabel={content?.busyAction ?? "처리하는 중"}
            autoFocus={!content?.danger}
          >
            {content?.action}
          </Button>
        </>
      }
    >
      {content?.detail ? <p className="text-body text-fg">{content.detail}</p> : null}
      {error ? (
        <p role="alert" className={cx("flex items-start gap-2 text-body text-fg-danger", content?.detail && "mt-3")}>
          <Icon name="alert" size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </Dialog>
  );
}
