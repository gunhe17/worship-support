import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";

export default function Check({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-xs border transition-colors duration-(--w-motion-micro)",
        checked ? "border-accent bg-accent text-on-accent" : "border-line-strong bg-surface text-transparent",
      )}
    >
      <Icon name="check" size={16} />
    </span>
  );
}
