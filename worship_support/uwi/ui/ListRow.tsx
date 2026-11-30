"use client";

import Link from "next/link";
import { forwardRef } from "react";

import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";

type Props = {
  title: React.ReactNode;
  meta?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  selected?: boolean;
  label?: string;
  flash?: boolean;
  rowKey?: string;
  className?: string;
};

const ListRow = forwardRef<HTMLElement, Props>(function ListRow(
  { title, meta, leading, trailing, href, onClick, selected, label, flash, rowKey, className },
  ref,
) {
  const interactive = Boolean(href || onClick);
  const body = (
    <>
      {leading ? <span className="flex shrink-0 items-center text-fg-muted">{leading}</span> : null}
      <span className="min-w-0 flex-1">
        <span className="flex min-w-0 items-center gap-2 text-body-strong text-fg">{title}</span>
        {meta ? <span className="block truncate text-body text-fg-muted">{meta}</span> : null}
      </span>
      {trailing ? <span className="flex shrink-0 items-center gap-2">{trailing}</span> : null}
      {href ? <Icon name="arrowRight" size={20} className="shrink-0 text-fg-muted" /> : null}
    </>
  );
  const classes = cx(
    "flex min-h-touch w-full items-center gap-4 border-l-2 px-4 py-2 text-left",
    selected ? "border-l-line-accent bg-accent-muted" : "border-l-transparent",
    interactive && "transition-colors duration-(--motion-duration-micro) hover:bg-transparent-hover focus-visible:-outline-offset-2",
    flash && "row-flash",
    className,
  );
  if (href) {
    return (
      <Link ref={ref as React.Ref<HTMLAnchorElement>} href={href} aria-label={label} aria-current={selected ? "page" : undefined} data-row={rowKey} className={classes}>
        {body}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        onClick={onClick}
        aria-label={label}
        aria-pressed={selected}
        data-row={rowKey}
        className={classes}
      >
        {body}
      </button>
    );
  }
  return (
    <div ref={ref as React.Ref<HTMLDivElement>} data-row={rowKey} className={classes}>
      {body}
    </div>
  );
});

export default ListRow;

export function Name({ name, email, duplicate }: { name: string; email?: string | null; duplicate?: boolean }) {
  return (
    <>
      <span className="truncate">{name}</span>
      {duplicate && email ? <span className="min-w-0 truncate text-body text-fg-muted">{email}</span> : null}
    </>
  );
}
