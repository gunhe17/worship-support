import { cx } from "@/lib/cx";

export default function Surface({
  children,
  list,
  labelledBy,
  className,
}: {
  children: React.ReactNode;
  list?: boolean;
  labelledBy?: string;
  className?: string;
}) {
  return (
    <div
      aria-labelledby={labelledBy}
      className={cx("overflow-hidden rounded-md border border-line bg-canvas", list ? "divide-y divide-line-muted" : "p-6", className)}
    >
      {children}
    </div>
  );
}
