import { forwardRef, useId } from "react";

import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";
import IconButton from "@/ui/IconButton";

export type BannerTone = "info" | "success" | "critical" | "warning";

const tones: Record<BannerTone, { box: string; icon: string; name: string }> = {
  info: { box: "border-line-accent-muted bg-accent-muted", icon: "text-fg-accent", name: "info" },
  success: { box: "border-line-success-muted bg-success-muted", icon: "text-fg-success", name: "checkCircle" },
  critical: { box: "border-line-danger-muted bg-danger-muted", icon: "text-fg-danger", name: "stop" },
  warning: { box: "border-line-attention-muted bg-attention-muted", icon: "text-fg-attention", name: "alert" },
};

type Props = {
  tone?: BannerTone;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: string;
  actions?: React.ReactNode;
  onDismiss?: () => void;
  className?: string;
};

const Banner = forwardRef<HTMLElement, Props>(function Banner({ tone = "info", title, description, icon, actions, onDismiss, className }, ref) {
  const look = tones[tone];
  const titleId = useId();
  return (
    <section ref={ref} aria-labelledby={titleId} tabIndex={-1} className={cx("@container rounded-md border p-4 text-body text-fg outline-none focus-visible:outline-2", look.box, className)}>
      <div className="flex flex-wrap items-start gap-x-2 gap-y-3">
        <Icon name={icon ?? look.name} size={16} className={cx("mt-0.5 shrink-0", look.icon)} />
        <div className="min-w-0 flex-1">
          <h2 id={titleId} className="text-body-strong">
            {title}
          </h2>
          {description ? <div className="mt-1">{description}</div> : null}
        </div>
        {onDismiss ? <IconButton icon="close" label="배너 닫기" onClick={onDismiss} className="-my-2 -mr-2" /> : null}
        {actions ? <div className={cx("flex basis-full items-center gap-3 pl-6", !onDismiss && "@banner:basis-auto @banner:pl-0")}>{actions}</div> : null}
      </div>
    </section>
  );
});

export default Banner;
