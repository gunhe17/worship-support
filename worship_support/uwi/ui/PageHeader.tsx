import Link from "next/link";

import Icon from "@/ui/Icon";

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
    <header className="mb-8">
      {back ? (
        <Link
          href={back.href}
          className="press -ml-2 mb-3 inline-flex min-h-touch items-center gap-1 rounded-control px-2 text-body-strong font-semibold text-fg-muted hover:bg-transparent-hover hover:text-fg"
        >
          <Icon name="chevronLeft" size={20} />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-title-medium tracking-tight break-words text-fg">
            <span className="min-w-0">{title}</span>
            {count !== undefined ? <span className="text-title-small font-semibold text-fg-muted">{count}</span> : null}
          </h1>
          {description ? <div className="mt-2 text-body text-fg-muted">{description}</div> : null}
        </div>
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
