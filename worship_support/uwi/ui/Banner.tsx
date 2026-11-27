import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";
import IconButton from "@/ui/IconButton";

export type BannerTone = "info" | "success" | "critical" | "warning";

const tones: Record<BannerTone, { box: string; icon: string; name: string }> = {
  info: { box: "border-line-accent-muted bg-accent-muted", icon: "text-fg-accent", name: "info" },
  success: { box: "border-line-success-muted bg-success-muted", icon: "text-fg-success", name: "checkCircle" },
  critical: { box: "border-line-danger-muted bg-danger-muted", icon: "text-fg-danger", name: "alert" },
  warning: { box: "border-line-attention-muted bg-attention-muted", icon: "text-fg-attention", name: "alert" },
};

export default function Banner({
  tone = "info",
  title,
  description,
  icon,
  actions,
  onDismiss,
  className,
}: {
  tone?: BannerTone;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: string;
  actions?: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
}) {
  const look = tones[tone];
  return (
    <div
      role={tone === "critical" ? "alert" : "status"}
      className={cx("enter-fade flex flex-wrap items-start gap-x-3 gap-y-3 rounded-md border p-4 text-body text-fg", look.box, className)}
    >
      <Icon name={icon ?? look.name} size={16} className={cx("mt-0.5 shrink-0", look.icon)} />
      <div className="min-w-0 flex-1">
        <p className="text-body-strong">{title}</p>
        {description ? <div className="mt-1 text-fg-muted">{description}</div> : null}
      </div>
      {actions ? <div className="flex basis-full items-center gap-2 pl-7 md:basis-auto md:pl-0">{actions}</div> : null}
      {onDismiss ? <IconButton icon="close" label="배너 닫기" onClick={onDismiss} className="-my-2 -mr-2" /> : null}
    </div>
  );
}
