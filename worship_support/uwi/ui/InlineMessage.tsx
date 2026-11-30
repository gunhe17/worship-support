"use client";

import { useEffect, useRef } from "react";

import { cx } from "@/lib/cx";
import { announce } from "@/ui/Announcer";
import Icon from "@/ui/Icon";

export type InlineTone = "success" | "critical" | "warning" | "unavailable";

const tones: Record<InlineTone, { text: string; icon: string }> = {
  success: { text: "text-fg-success", icon: "checkCircle" },
  critical: { text: "text-fg-danger", icon: "alert" },
  warning: { text: "text-fg-attention", icon: "alert" },
  unavailable: { text: "text-fg-muted", icon: "alert" },
};

export default function InlineMessage({ tone = "success", children, className }: { tone?: InlineTone; children: React.ReactNode; className?: string }) {
  const element = useRef<HTMLDivElement>(null);
  const spoken = useRef("");

  useEffect(() => {
    const text = element.current?.textContent ?? "";
    if (tone === "unavailable" || !text || text === spoken.current) return;
    spoken.current = text;
    announce(text);
  });

  return (
    <div ref={element} className={cx("flex items-start gap-2 text-body", tones[tone].text, className)}>
      <Icon name={tones[tone].icon} size={16} className="mt-0.5 shrink-0" />
      <span className="min-w-0">{children}</span>
    </div>
  );
}
