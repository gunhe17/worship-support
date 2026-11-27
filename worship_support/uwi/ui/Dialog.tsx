"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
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
  const [form, setForm] = useState(false);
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

  useLayoutEffect(() => {
    if (mounted) setForm(Boolean(panel.current?.querySelector("input, textarea, [role='radiogroup']")));
  });

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-4">
      <div aria-hidden="true" onClick={close} className={cx("absolute inset-0 bg-backdrop", leaving ? "exit-fade" : "enter-fade")} />
      <div
        ref={panel}
        role={alert ? "alertdialog" : "dialog"}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cx(
          "relative flex w-full flex-col bg-canvas shadow-floating-large outline-none md:max-h-[calc(100dvh-calc(var(--spacing)*8))] md:max-w-dialog md:rounded-lg",
          form ? "h-dvh md:h-auto" : "max-h-[85dvh] rounded-t-lg",
          leaving ? "exit-pop" : "enter-pop",
        )}
      >
        <div className="flex items-start gap-2 pt-2 pr-2 pb-2 pl-4">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="pt-2 text-title-small text-fg">
              {title}
            </h2>
            {description ? (
              <div id={descriptionId} className="mt-1 text-body text-fg-muted">
                {description}
              </div>
            ) : null}
          </div>
          {alert ? null : <IconButton icon="close" label={closeLabel} onClick={close} disabled={busy} />}
        </div>
        {children ? <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-4">{children}</div> : null}
        {footer ? <div className="flex flex-col-reverse gap-2 border-t border-line p-4 pb-[max(calc(var(--spacing)*4),env(safe-area-inset-bottom))] md:flex-row md:justify-end md:pb-4">{footer}</div> : <div className="h-4" />}
      </div>
    </div>,
    document.body,
  );
}
