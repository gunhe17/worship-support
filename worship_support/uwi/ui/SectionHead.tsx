import { cx } from "@/lib/cx";

export default function SectionHead({
  title,
  count,
  trailing,
  id,
  className,
}: {
  title: string;
  count?: number;
  trailing?: React.ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={cx("flex min-h-touch items-center justify-between gap-4", className)}>
      <h2 id={id} className="text-title-small text-fg">
        {title}
        {count !== undefined ? <span className="ml-2 text-body-strong font-semibold text-fg-muted">{count}</span> : null}
      </h2>
      {trailing}
    </div>
  );
}
