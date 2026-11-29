"use client";

import Link from "next/link";

import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";
import Label from "@/ui/Label";

export default function NavItem({
  href,
  icon,
  label,
  active,
  collapsed,
  disabled,
  count,
  quiet,
}: {
  href?: string;
  icon: string;
  label: string;
  active?: boolean;
  collapsed?: boolean;
  disabled?: boolean;
  count?: number;
  quiet?: boolean;
}) {
  const classes = cx(
    "relative flex min-h-control w-full items-center gap-3 rounded-sm text-body transition-colors duration-(--motion-duration-micro)",
    collapsed ? "justify-center px-0" : "px-3",
    disabled
      ? "cursor-default text-fg-muted"
      : active
        ? "bg-transparent-hover font-semibold text-fg before:absolute before:inset-y-1.5 before:-left-2 before:w-1 before:rounded-full before:bg-accent before:content-['']"
        : "text-fg hover:bg-transparent-hover",
  );
  if (disabled || !href) {
    return (
      <li>
        <span aria-disabled="true" title={collapsed ? `${label} · 준비 중` : undefined} className={classes}>
          <Icon name={icon} size={20} className="shrink-0" />
          <span className={cx("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{label}</span>
          <Label className={cx(collapsed && "sr-only")}>준비 중</Label>
        </span>
      </li>
    );
  }
  const badge = count && count > 0 ? (count > 99 ? "99+" : String(count)) : null;
  return (
    <li>
      <Link href={href} aria-current={active ? "page" : undefined} title={collapsed ? label : undefined} className={cx("press nav-tilt", classes)}>
        <Icon name={icon} size={20} className="shrink-0" />
        <span className={cx("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{label}</span>
        {badge ? (
          <span
            aria-label={quiet ? `${count}명` : `새 요청 ${count}건`}
            className={cx(
              "grid min-w-6 place-items-center rounded-full px-1.5 text-caption font-semibold tabular-nums",
              quiet ? "bg-neutral-muted text-fg-muted" : "bg-accent text-on-emphasis",
              collapsed && "absolute top-0.5 right-0.5 min-w-4 px-1 leading-4",
            )}
          >
            {badge}
          </span>
        ) : null}
      </Link>
    </li>
  );
}
