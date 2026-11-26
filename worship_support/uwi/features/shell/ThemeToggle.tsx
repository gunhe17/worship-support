"use client";

import { useEffect, useState } from "react";

import IconButton from "@/ui/IconButton";

const THEME_KEY = "worship:theme";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [spun, setSpun] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  const toggle = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {}
    setDark(!dark);
    setSpun(true);
  };

  return (
    <IconButton
      key={dark ? "dark" : "light"}
      icon={dark ? "sun" : "moon"}
      label={dark ? "라이트 모드로 바꾸기" : "다크 모드로 바꾸기"}
      pressed={dark}
      onClick={toggle}
      className={spun ? "theme-pop" : undefined}
    />
  );
}
