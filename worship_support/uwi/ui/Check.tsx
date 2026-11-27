import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";

export default function Check({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-xs border transition-colors duration-(--motion-duration-micro)",
        checked ? "border-line-accent bg-accent text-on-emphasis" : "border-line-emphasis bg-canvas text-transparent",
      )}
    >
      <Icon name="check" size={16} />
    </span>
  );
}
