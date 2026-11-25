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
      <h2 id={id} className="text-section text-ink">
        {title}
        {count !== undefined ? <span className="ml-2 text-label font-semibold text-secondary">{count}</span> : null}
      </h2>
      {trailing}
    </div>
  );
}
