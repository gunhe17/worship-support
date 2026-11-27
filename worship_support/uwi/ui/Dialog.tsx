"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";

import { cx } from "@/lib/cx";
import IconButton from "@/ui/IconButton";
import useFocusTrap from "@/ui/useFocusTrap";
import usePresence from "@/ui/usePresence";

export default function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  busy,
  alert,
  closeLabel = "닫기",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  busy?: boolean;
  alert?: boolean;
  closeLabel?: string;
}) {
  const { mounted, leaving } = usePresence(open, null);
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const close = () => {
    if (!busy) onClose();
  };
  useFocusTrap(open, panel, close);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 md:items-center">
      <div aria-hidden="true" onClick={close} className={cx("absolute inset-0 bg-backdrop", leaving ? "exit-fade" : "enter-fade")} />
      <div
        ref={panel}
        role={alert ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cx(
          "relative flex max-h-[calc(100dvh-calc(var(--spacing)*8))] w-full max-w-dialog flex-col rounded-lg bg-canvas shadow-floating outline-none",
          leaving ? "exit-pop" : "enter-pop",
        )}
      >
        <div className="flex items-start gap-3 px-6 pt-6">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-title-small text-fg">
              {title}
            </h2>
            {description ? (
              <div id={descriptionId} className="mt-2 text-body text-fg-muted">
                {description}
              </div>
            ) : null}
          </div>
          {alert ? null : <IconButton icon="close" label={closeLabel} onClick={close} disabled={busy} className="-mt-2 -mr-3" />}
        </div>
        {children ? <div className="min-h-0 overflow-y-auto px-6 pt-4">{children}</div> : null}
        {footer ? <div className="flex flex-col-reverse gap-2 px-6 pt-6 pb-6 md:flex-row md:justify-end">{footer}</div> : <div className="h-6" />}
      </div>
    </div>,
    document.body,
  );
}
