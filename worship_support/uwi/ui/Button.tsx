"use client";

import Link from "next/link";

import { cx } from "@/lib/cx";

export type Variant = "primary" | "default" | "invisible" | "danger" | "link";
type Size = "medium" | "small";

const variants: Record<Variant, string> = {
  primary: "border border-line-translucent bg-accent text-on-emphasis shadow-resting hover:bg-accent-hover active:bg-accent-active active:shadow-primary-selected",
  default: "border border-line bg-control text-fg-control shadow-button hover:bg-control-hover active:bg-control-active",
  invisible: "border border-transparent bg-transparent text-fg-control hover:bg-transparent-hover active:bg-transparent-active",
  danger: "border border-line bg-control text-danger-button shadow-button hover:border-line-translucent hover:bg-danger-hover hover:text-on-emphasis hover:shadow-resting active:border-line-translucent active:bg-danger-active active:text-on-emphasis active:shadow-danger-selected",
  link: "rounded-none bg-transparent text-fg-accent hover:underline underline-offset-2",
};

const sizes: Record<Size, string> = {
  medium: "min-h-control gap-2 px-(--control-medium-paddingInline-normal) text-body",
  small: "min-h-control-compact gap-1 px-(--control-small-paddingInline-condensed) text-(length:--text-body-size-small) leading-(--text-body-lineHeight-small)",
};

const off: Record<Variant, string> = {
  primary: "border border-primary-disabled bg-primary-disabled text-primary-fg-disabled",
  default: "border border-line-disabled bg-disabled text-fg-disabled",
  invisible: "border border-transparent bg-transparent text-fg-disabled",
  danger: "border border-line-disabled bg-disabled text-danger-button-disabled",
  link: "bg-transparent text-fg-disabled",
};

export default function Button({
  variant = "default",
  size = "medium",
  full,
  disabled,
  busy,
  busyLabel,
  onClick,
  href,
  children,
  type = "button",
  label,
  title,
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
  title?: string;
  className?: string;
  autoFocus?: boolean;
}) {
  const classes = cx(
    "press touch-target inline-flex shrink-0 items-center justify-center rounded-control font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow] duration-(--motion-duration-micro)",
    variant === "link" ? "min-h-touch gap-2 px-0 text-body" : sizes[size],
    busy ? variants[variant] : disabled ? cx(off[variant], "cursor-not-allowed") : variants[variant],
    full && "w-full",
    className,
  );
  if (href && !disabled && !busy) {
    return (
      <Link href={href} aria-label={label} title={title} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <>
      <button
        type={type}
        aria-label={label}
        title={title}
        aria-disabled={busy || undefined}
        disabled={disabled}
        onClick={busy ? undefined : onClick}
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
      <span className="sr-only" aria-live="polite">
        {busy ? (busyLabel ?? "처리하는 중") : ""}
      </span>
    </>
  );
}
