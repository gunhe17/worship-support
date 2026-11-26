import { cx } from "@/lib/cx";

const grid = "md:grid md:grid-cols-[minmax(0,1.4fr)_minmax(0,1.2fr)_104px_176px] md:items-center md:gap-x-6 md:gap-y-0";

export default function PeopleRows({ columns, children, className }: { columns?: string[]; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      {columns ? (
        <div aria-hidden="true" className={cx("hidden px-4 pb-2 text-label text-secondary", grid)}>
          {columns.map((column, index) => (
            <span key={index}>{column}</span>
          ))}
        </div>
      ) : null}
      <ul className="flex flex-col gap-2">{children}</ul>
    </div>
  );
}

export function PersonRow({
  avatar,
  name,
  sub,
  detail,
  status,
  actions,
  buttons,
  onOpen,
  onOpenPerson,
  selected,
  label,
  rowKey,
}: {
  avatar: React.ReactNode;
  name: React.ReactNode;
  sub?: React.ReactNode;
  detail?: React.ReactNode;
  status?: React.ReactNode;
  actions?: React.ReactNode;
  buttons?: boolean;
  onOpen?: () => void;
  onOpenPerson?: () => void;
  selected?: boolean;
  label?: string;
  rowKey?: string;
}) {
  const person = (
    <>
      {avatar}
      <span className="min-w-0">
        <span className="flex min-w-0 items-center gap-2 text-body-strong text-ink">{name}</span>
        {sub ? <span className="block truncate text-label font-normal text-secondary">{sub}</span> : null}
      </span>
    </>
  );
  const body = (
    <>
      {onOpenPerson ? (
        <button
          type="button"
          onClick={onOpenPerson}
          aria-label={label}
          className="press -my-1 -ml-2 flex min-w-0 flex-1 items-center gap-3 rounded-sm py-1 pl-2 text-left transition-colors duration-(--w-motion-micro) hover:bg-selected"
        >
          {person}
        </button>
      ) : (
        <span className="flex min-w-0 flex-1 items-center gap-3">{person}</span>
      )}
      <span className="order-last block min-w-0 basis-full pl-[52px] text-body text-ink md:order-none md:basis-auto md:pl-0">{detail}</span>
      <span className="shrink-0">{status}</span>
      <span className={cx("flex items-center justify-end gap-2", buttons ? "order-last basis-full md:order-none md:basis-auto" : "shrink-0")}>{actions}</span>
    </>
  );
  const classes = cx(
    "flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-md border px-4 py-3 text-left transition-[border-color,background-color] duration-(--w-motion-micro)",
    grid,
    selected ? "border-selected-border bg-selected" : "border-transparent bg-surface/70 hover:border-line-strong hover:bg-surface",
  );
  return (
    <li>
      {onOpen ? (
        <button type="button" onClick={onOpen} aria-label={label} aria-pressed={selected} data-row={rowKey} className={cx("press focus-visible:-outline-offset-2", classes)}>
          {body}
        </button>
      ) : (
        <div data-row={rowKey} className={classes}>
          {body}
        </div>
      )}
    </li>
  );
}

export function Chip({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "accent" | "success" | "warning" }) {
  return (
    <span
      className={cx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-label font-semibold whitespace-nowrap",
        tone === "accent" && "bg-accent-tint text-accent-text",
        tone === "success" && "bg-success-tint text-success",
        tone === "warning" && "bg-warning-tint text-warning",
        tone === "neutral" && "bg-canvas text-secondary",
      )}
    >
      {children}
    </span>
  );
}
