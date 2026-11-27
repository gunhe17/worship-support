"use client";

import { useEffect, useState } from "react";

import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";

type Kind = "success" | "error" | "info";
type Item = { id: number; text: string; kind: Kind; leaving: boolean };

let push: ((text: string, kind: Kind) => void) | null = null;
let queued: Array<{ text: string; kind: Kind }> = [];

export function toast(text: string, kind: Kind = "success") {
  if (push) push(text, kind);
  else queued.push({ text, kind });
}

const icons: Record<Kind, { name: string; tone: string }> = {
  success: { name: "checkCircle", tone: "text-fg-success" },
  error: { name: "alert", tone: "text-fg-danger" },
  info: { name: "info", tone: "text-fg-accent" },
};

export default function Toaster() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    let next = 0;
    push = (text, kind) => {
      const id = ++next;
      setItems((current) => [...current.slice(-1), { id, text, kind, leaving: false }]);
      window.setTimeout(() => setItems((current) => current.map((item) => (item.id === id ? { ...item, leaving: true } : item))), kind === "error" ? 5000 : 3000);
      window.setTimeout(() => setItems((current) => current.filter((item) => item.id !== id)), kind === "error" ? 5200 : 3200);
    };
    queued.forEach((item) => push?.(item.text, item.kind));
    queued = [];
    return () => {
      push = null;
    };
  }, []);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex flex-col items-center gap-2 px-4">
      {items.map((item) => (
        <div
          key={item.id}
          className={cx(
            "flex max-w-dialog items-start gap-2 rounded-md border border-line bg-canvas px-4 py-3 text-body text-fg shadow-floating",
            item.leaving ? "exit-fade" : "enter-rise",
          )}
        >
          <Icon name={icons[item.kind].name} size={20} className={cx("shrink-0", icons[item.kind].tone)} />
          <span>{item.text}</span>
        </div>
      ))}
    </div>
  );
}
