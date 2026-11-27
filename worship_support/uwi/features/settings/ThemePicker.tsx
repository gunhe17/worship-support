"use client";

import { useEffect, useState } from "react";

import { cx } from "@/lib/cx";
import { applyTheme, readTheme, type ThemeChoice } from "@/lib/theme";
import Icon from "@/ui/Icon";

const choices: Array<{ value: ThemeChoice; label: string; icon: string }> = [
  { value: "light", label: "라이트", icon: "sun" },
  { value: "dark", label: "다크", icon: "moon" },
  { value: "system", label: "시스템 설정 따르기", icon: "monitor" },
];

export default function ThemePicker({ labelledBy }: { labelledBy: string }) {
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
    <div role="radiogroup" aria-labelledby={labelledBy} className="grid grid-cols-3 gap-2">
      {choices.map((item) => (
        <button
          key={item.value}
          type="button"
          role="radio"
          aria-checked={theme === item.value}
          onClick={() => choose(item.value)}
          className={cx(
            "press flex flex-col items-center gap-2 rounded-md border px-2 py-4 text-body-strong font-medium transition-[border-color,background-color] duration-(--motion-duration-micro)",
            theme === item.value ? "border-line-accent bg-accent-muted text-fg-accent" : "border-line bg-canvas text-fg-muted hover:border-line-emphasis hover:text-fg",
          )}
        >
          <Icon name={item.icon} size={22} />
          <span className="text-center">{item.label}</span>
        </button>
      ))}
    </div>
  );
}
