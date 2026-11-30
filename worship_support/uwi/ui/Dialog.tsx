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
  small,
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
  small?: boolean;
}) {
  const { mounted, leaving } = usePresence(open, null);
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const body = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);
  const [form, setForm] = useState(false);
  const [scrolls, setScrolls] = useState(false);
  const close = () => {
    if (!busy) onClose();
  };
  useFocusTrap(open && mounted, panel, close);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useLayoutEffect(() => {
    if (!mounted) return;
    setForm(Boolean(panel.current?.querySelector("input, textarea, [role='radiogroup']")));
    setScrolls(Boolean(body.current && body.current.scrollHeight > body.current.clientHeight));
  });

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-8">
      <div
        aria-hidden="true"
        onMouseDown={(event) => {
          pressed.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (pressed.current && event.target === event.currentTarget) close();
          pressed.current = false;
        }}
        className={cx("absolute inset-0 bg-backdrop", leaving ? "exit-fade" : "enter-backdrop")}
      />
      <div
        ref={panel}
        role={alert ? "alertdialog" : "dialog"}
        aria-modal="true"
        data-leaving={leaving || undefined}
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cx(
          "relative flex w-full flex-col bg-canvas-overlay shadow-floating-small outline-none md:max-h-[calc(100dvh-calc(var(--spacing)*16))] md:rounded-lg",
          small ? "md:max-w-dialog-small" : "md:max-w-dialog",
          form ? "h-dvh md:h-auto" : "max-h-[calc(100dvh-calc(var(--spacing)*16))] rounded-t-lg",
          leaving ? "exit-pop" : form ? "enter-dialog" : "enter-sheet md:enter-dialog",
        )}
      >
        <div className="flex max-h-[35vh] shrink-0 items-start overflow-y-auto border-b border-line p-2">
          <div className="flex min-w-0 flex-1 flex-col px-2 py-1.5">
            <h2 id={titleId} className="text-body-strong text-fg">
              {title}
            </h2>
            {description ? (
              <div id={descriptionId} className="mt-1 text-caption text-fg-muted">
                {description}
              </div>
            ) : null}
          </div>
          <IconButton icon="close" label={closeLabel} onClick={close} disabled={busy} />
        </div>
        {children ? (
          <div ref={body} className={cx("min-h-0 flex-1 overflow-y-auto p-4", Boolean(footer) && scrolls && "border-b border-line")}>
            {children}
          </div>
        ) : null}
        {footer ? <div className="flex shrink-0 flex-wrap justify-end gap-2 p-4 pb-[max(calc(var(--spacing)*4),env(safe-area-inset-bottom))] md:pb-4">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
