import Link from "next/link";

import Icon from "@/ui/Icon";

export default function Notice({ icon, title, action, href }: { icon: string; title: string; action: string; href: string }) {
  return (
    <Link
      href={href}
      className="press enter-fade flex min-h-control items-center gap-3 rounded-md border border-line bg-wash px-5 py-3.5 text-fg shadow-resting transition-[border-color] duration-(--motion-duration-micro) hover:border-line-accent"
    >
      <Icon name={icon} size={20} className="shrink-0 text-fg-accent" />
      <span className="min-w-0 flex-1 truncate text-body-strong">{title}</span>
      <span className="flex shrink-0 items-center gap-1 text-body-strong text-fg-accent">
        {action}
        <Icon name="arrowRight" size={16} />
      </span>
    </Link>
  );
}
