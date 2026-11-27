import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Label from "@/ui/Label";

export function Empty({
  text,
  description,
  action,
  icon,
  onAction,
  href,
  children,
}: {
  text: string;
  description?: string;
  action?: string;
  icon?: "plus" | "userPlus";
  onAction?: () => void;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="enter-fade flex flex-col items-center gap-4 rounded-md border border-line px-6 py-8 text-center">
      <span aria-hidden="true" className="orb size-10 shrink-0" />
      <div className="max-w-md">
        <p className="text-title-small text-fg">{text}</p>
        {description ? <p className="mt-1 text-body text-fg-muted">{description}</p> : null}
      </div>
      {action && (onAction || href) ? (
        <Button variant="primary" onClick={onAction} href={href}>
          {icon ? <Icon name={icon} size={16} /> : null}
          {action}
        </Button>
      ) : null}
      {children}
    </div>
  );
}

export function Failed({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="enter-fade flex flex-col items-center gap-4 rounded-md border border-line bg-canvas px-6 py-8 text-center">
      <Icon name="alert" size={24} className="shrink-0 text-fg-danger" />
      <p className="text-body text-fg">{message}</p>
      {onRetry ? (
        <Button variant="default" onClick={onRetry}>
          다시 시도
        </Button>
      ) : null}
    </div>
  );
}

export function Blocked({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2 text-body text-fg-muted">
      <Label>준비 중</Label>
      {text}
    </p>
  );
}
