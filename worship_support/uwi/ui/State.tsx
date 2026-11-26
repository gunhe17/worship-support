import Button from "@/ui/Button";
import Icon from "@/ui/Icon";

export function Empty({
  text,
  action,
  icon,
  onAction,
  href,
  children,
}: {
  text: string;
  action?: string;
  icon?: "plus" | "userPlus";
  onAction?: () => void;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="enter-fade flex flex-col items-start gap-4 rounded-md border border-dashed border-line-strong px-6 py-8">
      <p className="flex items-center gap-3 text-body text-secondary">
        <span aria-hidden="true" className="orb size-8 shrink-0" />
        {text}
      </p>
      {action && (onAction || href) ? (
        <Button variant="primary" onClick={onAction} href={href}>
          {icon ? <Icon name={icon} size={18} /> : null}
          {action}
        </Button>
      ) : null}
      {children}
    </div>
  );
}

export function Failed({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="enter-fade flex flex-col items-start gap-4 rounded-md border border-line bg-surface px-6 py-6">
      <p className="flex items-start gap-2 text-body text-ink">
        <Icon name="alert" size={20} className="shrink-0 text-danger" />
        {message}
      </p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          다시 시도
        </Button>
      ) : null}
    </div>
  );
}

export function Blocked({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2 text-label font-normal text-secondary">
      <span className="rounded-full border border-line px-2 text-caption text-muted">준비 중</span>
      {text}
    </p>
  );
}
