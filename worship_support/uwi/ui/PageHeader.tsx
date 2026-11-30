import Link from "next/link";

import Icon from "@/ui/Icon";
import { CounterLabel } from "@/ui/Label";

export default function PageHeader({
  title,
  count,
  description,
  actions,
  back,
}: {
  title: React.ReactNode;
  count?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-4 lg:mb-6">
      {back ? (
        <Link href={back.href} className="mb-2 inline-flex min-h-touch items-center gap-2 text-body text-fg-accent hover:underline underline-offset-2">
          <Icon name="arrowLeft" size={16} />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-3">
        <div className="min-w-0 grow basis-60">
          <h1 className="flex flex-wrap items-center gap-x-2 gap-y-1 text-title-medium break-words text-fg">
            <span className="min-w-0">{title}</span>
            {count !== undefined ? <CounterLabel>{count}</CounterLabel> : null}
          </h1>
          {description ? <div className="mt-2 text-body text-fg">{description}</div> : null}
        </div>
        {actions ? <div className="flex min-h-8 shrink-0 flex-wrap items-center justify-end gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
