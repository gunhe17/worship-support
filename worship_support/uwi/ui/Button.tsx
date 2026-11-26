"use client";

import Link from "next/link";

import { cx } from "@/lib/cx";

export type Variant = "primary" | "secondary" | "quiet" | "danger" | "dangerQuiet" | "inlineLink";
type Size = "default" | "compact";

const variants: Record<Variant, string> = {
  primary: "bg-accent font-semibold text-on-accent shadow-soft hover:bg-accent-hover active:bg-accent-pressed",
  secondary: "border border-line bg-surface font-semibold text-ink shadow-soft hover:border-line-strong hover:bg-selected",
  quiet: "bg-transparent font-medium text-secondary hover:bg-selected hover:text-ink",
  danger: "bg-danger font-semibold text-on-accent hover:opacity-90",
  dangerQuiet: "bg-transparent font-semibold text-danger hover:bg-danger-tint",
  inlineLink: "bg-transparent font-semibold text-accent-text underline decoration-1 underline-offset-4 hover:text-accent-text-hover",
};

const sizes: Record<Size, string> = {
  default: "min-h-control",
  compact: "min-h-control-compact",
};

const off: Record<Variant, string> = {
  primary: "border border-line bg-canvas font-semibold text-muted",
  secondary: "border border-line bg-canvas font-semibold text-muted",
  quiet: "bg-transparent font-medium text-muted",
  danger: "border border-line bg-canvas font-semibold text-muted",
  dangerQuiet: "bg-transparent font-semibold text-muted",
  inlineLink: "bg-transparent font-semibold text-muted",
};

export default function Button({
  variant = "secondary",
  size = "default",
  full,
  disabled,
  busy,
  busyLabel,
  onClick,
  href,
  children,
  type = "button",
  label,
  className,
  autoFocus,
}: {
  variant?: Variant;
  size?: Size;
  full?: boolean;
  disabled?: boolean;
  busy?: boolean;
  busyLabel?: string;
  onClick?: () => void;
  href?: string;
  children: React.ReactNode;
  type?: "button" | "submit";
  label?: string;
  className?: string;
  autoFocus?: boolean;
}) {
  const locked = Boolean(disabled || busy);
  const classes = cx(
    "press inline-flex shrink-0 items-center justify-center gap-2 rounded-full text-body whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-(--w-motion-micro)",
    variant === "inlineLink" ? "min-h-touch px-1" : cx(sizes[size], "px-5"),
    busy ? cx(variants[variant], "cursor-progress") : disabled ? cx(off[variant], "cursor-not-allowed") : variants[variant],
    full && "w-full",
    className,
  );
  if (href && !locked) {
    return (
      <Link href={href} aria-label={label} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type={type}
      aria-label={label}
      aria-busy={busy || undefined}
      disabled={locked}
      onClick={onClick}
      autoFocus={autoFocus}
      className={classes}
    >
      {busy ? (
        <>
          <span aria-hidden="true" className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent" />
          {busyLabel ?? children}
        </>
      ) : (
        children
      )}
    </button>
  );
}
