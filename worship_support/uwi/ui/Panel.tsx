"use client";

import { useEffect, useId, useRef } from "react";

import IconButton from "@/ui/IconButton";

export default function Panel({
  title,
  subtitle,
  onClose,
  closeLabel = "닫기",
  closable = true,
  focusKey,
  children,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onClose: () => void;
  closeLabel?: string;
  closable?: boolean;
  focusKey?: string;
  children: React.ReactNode;
}) {
  const titleId = useId();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [focusKey]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (document.querySelector("[aria-modal='true']")) return;
      onClose();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onClose]);

  return (
    <aside aria-labelledby={titleId} className="enter-panel flex min-h-0 w-full flex-col bg-surface">
      <div className="flex items-start gap-3 border-b border-line px-6 pt-5 pb-4">
        <div className="min-w-0 flex-1">
          <h2 id={titleId} ref={heading} tabIndex={-1} className="text-panel-title break-words text-ink outline-none">
            {title}
          </h2>
          {subtitle ? <div className="mt-1 text-label font-normal text-secondary">{subtitle}</div> : null}
        </div>
        {closable ? <IconButton icon="close" label={closeLabel} onClick={onClose} className="-mr-3" /> : null}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">{children}</div>
    </aside>
  );
}
