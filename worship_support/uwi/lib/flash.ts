import { emit } from "@/lib/events";

export type FlashTone = "success" | "critical" | "info";

export type Flash = { text: string; tone: FlashTone; at: string | null };

let waiting: Flash | null = null;

export function flash(text: string, tone: FlashTone = "success", at: string | null = null): void {
  waiting = { text, tone, at };
  emit("flash");
}

export function takeFlash(): Flash | null {
  const found = waiting;
  waiting = null;
  return found;
}
