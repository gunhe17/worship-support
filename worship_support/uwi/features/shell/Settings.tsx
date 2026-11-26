"use client";

import { useEffect, useState } from "react";

import { cx } from "@/lib/cx";
import { applyTheme, readTheme, type ThemeChoice } from "@/lib/theme";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import IconButton from "@/ui/IconButton";

const choices: Array<{ value: ThemeChoice; label: string; icon: string }> = [
  { value: "light", label: "라이트", icon: "sun" },
  { value: "dark", label: "다크", icon: "moon" },
  { value: "system", label: "시스템 설정 따르기", icon: "monitor" },
];

export default function Settings() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<ThemeChoice>("system");

  useEffect(() => {
    setTheme(readTheme());
  }, []);

  useEffect(() => {
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyTheme("system");
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, [theme]);

  const choose = (value: ThemeChoice) => {
    applyTheme(value);
    setTheme(value);
  };

  return (
    <>
      <IconButton icon="settings" label="설정" expanded={open} onClick={() => setOpen(true)} />
      <Dialog open={open} onClose={() => setOpen(false)} title="설정" closeLabel="설정 닫기">
        <section aria-labelledby="settings-theme">
          <h3 id="settings-theme" className="mb-3 text-label text-ink">
            화면 테마
          </h3>
          <div role="radiogroup" aria-labelledby="settings-theme" className="grid grid-cols-3 gap-2">
            {choices.map((item) => (
              <button
                key={item.value}
                type="button"
                role="radio"
                aria-checked={theme === item.value}
                onClick={() => choose(item.value)}
                className={cx(
                  "press flex flex-col items-center gap-2 rounded-md border px-2 py-4 text-label font-medium transition-[border-color,background-color] duration-(--w-motion-micro)",
                  theme === item.value ? "border-selected-border bg-selected text-accent-text" : "border-line text-secondary hover:border-line-strong hover:text-ink",
                )}
              >
                <Icon name={item.icon} size={22} />
                <span className="text-center">{item.label}</span>
              </button>
            ))}
          </div>
        </section>
      </Dialog>
    </>
  );
}
