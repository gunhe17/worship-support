"use client";

import { createContext, useContext } from "react";

import type { Me } from "@/lib/api";

export type ShellState = {
  me: Me | null;
  develop: boolean;
  drawer: boolean;
  panel: "notifications" | null;
  setPanel: (panel: "notifications" | null) => void;
  openMenu: () => void;
  openCode: (value?: string | null) => void;
};

export const ShellContext = createContext<ShellState>({
  me: null,
  develop: false,
  drawer: false,
  panel: null,
  setPanel: () => undefined,
  openMenu: () => undefined,
  openCode: () => undefined,
});

export function useShell(): ShellState {
  return useContext(ShellContext);
}
