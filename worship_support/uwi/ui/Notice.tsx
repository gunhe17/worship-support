import Link from "next/link";

import Icon from "@/ui/Icon";

export default function Notice({ icon, title, action, href }: { icon: string; title: string; action: string; href: string }) {
  return (
    <Link
      href={href}
      className="press enter-fade flex min-h-control items-center gap-3 rounded-md border border-line bg-wash px-5 py-3.5 text-ink shadow-soft transition-[border-color] duration-(--w-motion-micro) hover:border-selected-border"
    >
      <Icon name={icon} size={20} className="shrink-0 text-accent-text" />
      <span className="min-w-0 flex-1 truncate text-body-strong">{title}</span>
      <span className="flex shrink-0 items-center gap-1 text-label text-accent-text">
        {action}
        <Icon name="arrowRight" size={16} />
      </span>
    </Link>
  );
}
