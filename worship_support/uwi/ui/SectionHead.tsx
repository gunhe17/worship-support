import { cx } from "@/lib/cx";
import { CounterLabel } from "@/ui/Label";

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
        {count !== undefined ? <CounterLabel className="ml-2 align-middle">{count}</CounterLabel> : null}
      </h2>
      {trailing}
    </div>
  );
}
