"use client";

import Link from "next/link";
import { forwardRef } from "react";

import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";

type Props = {
  icon: string;
  label: string;
  onClick?: () => void;
  href?: string;
  expanded?: boolean;
  controls?: string;
  pressed?: boolean;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
};

const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
  { icon, label, onClick, href, expanded, controls, pressed, disabled, className, children },
  ref,
) {
  const classes = cx(
    "press touch-target relative inline-flex size-icon-button shrink-0 items-center justify-center rounded-control border border-transparent transition-colors duration-(--motion-duration-micro)",
    disabled ? "cursor-not-allowed text-fg-disabled" : "text-fg-muted hover:bg-transparent-hover active:bg-transparent-active",
    className,
  );
  if (href) {
    return (
      <Link href={href} aria-label={label} title={label} className={classes}>
        <Icon name={icon} size={16} />
        {children}
      </Link>
    );
  }
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={classes}
    >
      <Icon name={icon} size={16} />
      {children}
    </button>
  );
});

export default IconButton;
