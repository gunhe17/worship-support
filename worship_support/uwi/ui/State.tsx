"use client";

import { useEffect } from "react";

import { announce } from "@/ui/Announcer";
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
    <div className="@container">
      <div className="grid justify-items-center rounded-md border border-line p-8 text-center @max-blankslate:p-5">
        <span aria-hidden="true" className="orb mb-2 size-10 shrink-0" />
        <h2 className="mb-1 text-title-medium text-balance text-fg @max-blankslate:text-title-small">{text}</h2>
        {description ? <p className="text-body-large text-balance text-fg-muted @max-blankslate:text-body">{description}</p> : null}
        {action && (onAction || href) ? (
          <div className="mt-4 mb-4">
            <Button variant="primary" onClick={onAction} href={href}>
              {icon ? <Icon name={icon} size={16} /> : null}
              {action}
            </Button>
          </div>
        ) : null}
        {children ? <div className="mt-4">{children}</div> : null}
      </div>
    </div>
  );
}

export function Failed({ message, onRetry }: { message: string; onRetry?: () => void }) {
  useEffect(() => {
    announce(message);
  }, [message]);
  return (
    <div className="@container">
      <div className="grid justify-items-center rounded-md border border-line bg-canvas p-8 text-center @max-blankslate:p-5">
        <Icon name="alert" size={24} className="mb-2 shrink-0 text-fg-muted" />
        <h2 className="text-title-medium text-balance text-fg @max-blankslate:text-title-small">{message}</h2>
        {onRetry ? (
          <div className="mt-4 mb-4">
            <Button variant="primary" onClick={onRetry}>
              다시 시도
            </Button>
          </div>
        ) : null}
      </div>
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
