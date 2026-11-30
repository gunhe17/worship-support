"use client";

import { useEffect, useRef } from "react";

import Sidebar from "@/features/shell/Sidebar";
import { cx } from "@/lib/cx";
import useFocusTrap from "@/ui/useFocusTrap";
import usePresence from "@/ui/usePresence";

export default function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { mounted, leaving } = usePresence(open, null, 220);
  const panel = useRef<HTMLDivElement>(null);
  useFocusTrap(open && mounted, panel, onClose);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!mounted) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div aria-hidden="true" onClick={onClose} className={cx("absolute inset-0 bg-backdrop", leaving ? "exit-fade" : "enter-fade")} />
      <div
        ref={panel}
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="메뉴"
        tabIndex={-1}
        className={cx("relative h-full w-sidebar max-w-full bg-canvas shadow-floating outline-none", leaving ? "exit-drawer" : "enter-drawer")}
      >
        <Sidebar collapsed={false} onClose={onClose} />
      </div>
    </div>
  );
}
