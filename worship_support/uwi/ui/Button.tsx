"use client";

import Link from "next/link";

import { cx } from "@/lib/cx";

export type Variant = "primary" | "secondary" | "quiet" | "danger" | "dangerQuiet" | "inlineLink";
type Size = "default" | "compact";

const variants: Record<Variant, string> = {
  primary: "bg-accent font-semibold text-on-emphasis shadow-resting hover:bg-accent-hover active:bg-accent-active",
  secondary: "border border-line bg-canvas font-semibold text-fg shadow-resting hover:border-line-emphasis hover:bg-accent-muted",
  quiet: "bg-transparent font-medium text-fg-muted hover:bg-accent-muted hover:text-fg",
  danger: "bg-danger font-semibold text-on-emphasis hover:opacity-90",
  dangerQuiet: "bg-transparent font-semibold text-fg-danger hover:bg-danger-muted",
  inlineLink: "bg-transparent font-semibold text-fg-accent underline decoration-1 underline-offset-4 hover:text-fg-accent",
};

const sizes: Record<Size, string> = {
  default: "min-h-control",
  compact: "min-h-control-compact",
};

const off: Record<Variant, string> = {
  primary: "border border-line bg-neutral-muted font-semibold text-fg-muted",
  secondary: "border border-line bg-neutral-muted font-semibold text-fg-muted",
  quiet: "bg-transparent font-medium text-fg-muted",
  danger: "border border-line bg-neutral-muted font-semibold text-fg-muted",
  dangerQuiet: "bg-transparent font-semibold text-fg-muted",
  inlineLink: "bg-transparent font-semibold text-fg-muted",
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
    "press inline-flex shrink-0 items-center justify-center gap-2 rounded-control text-body whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-(--motion-duration-micro)",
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
