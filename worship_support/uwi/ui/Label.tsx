import { cx } from "@/lib/cx";

export type Tone = "neutral" | "accent" | "success" | "attention";

const tones: Record<Tone, string> = {
  neutral: "border-line text-fg",
  accent: "border-line-accent text-fg-accent",
  success: "border-success-emphasis text-fg-success",
  attention: "border-line-attention text-fg-attention",
};

export default function Label({ children, tone = "neutral", className }: { children: React.ReactNode; tone?: Tone; className?: string }) {
  return (
    <span className={cx("inline-flex h-5 shrink-0 items-center rounded-full border px-1.5 text-caption leading-none font-medium whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}

export function CounterLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cx("inline-flex h-4.5 shrink-0 items-center justify-center rounded-full border border-transparent bg-neutral-muted px-1.5 text-caption font-semibold text-fg tabular-nums", className)}>
      <span aria-hidden="true">{children}</span>
      <span className="sr-only">&nbsp;({children})</span>
    </span>
  );
}
