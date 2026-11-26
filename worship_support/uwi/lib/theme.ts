export type ThemeChoice = "light" | "dark" | "system";

const KEY = "worship:theme";

export function readTheme(): ThemeChoice {
  try {
    const saved = window.localStorage.getItem(KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

export function systemDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function applyTheme(choice: ThemeChoice) {
  try {
    if (choice === "system") window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, choice);
  } catch {}
  document.documentElement.dataset.theme = choice === "system" ? (systemDark() ? "dark" : "light") : choice;
}
