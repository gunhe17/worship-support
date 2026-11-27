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
      className={cx("overflow-hidden rounded-md border border-line bg-canvas shadow-resting", list ? "divide-y divide-line" : "p-6", className)}
    >
      {children}
    </div>
  );
}
