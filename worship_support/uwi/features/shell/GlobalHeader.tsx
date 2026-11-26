"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import BackButton from "@/features/shell/BackButton";
import Bell from "@/features/shell/Bell";
import { useShell } from "@/features/shell/ShellContext";
import WorkspaceSwitcher from "@/features/shell/WorkspaceSwitcher";
import { workspaceRoute } from "@/lib/route";
import { cx } from "@/lib/cx";
import IconButton from "@/ui/IconButton";

export default function GlobalHeader() {
  const { openMenu, drawer } = useShell();
  const night = (usePathname() ?? "/").startsWith("/agent");
  return (
    <header className={cx("sticky top-0 z-30 flex h-header shrink-0 items-center gap-2 px-4 backdrop-blur-[12px] md:px-6 lg:px-10", night && "night-scope")}>
      <IconButton icon="menu" label="메뉴 열기" onClick={openMenu} expanded={drawer} controls="mobile-navigation" className="-ml-2 lg:hidden" />
      <Suspense fallback={<span className="min-w-0 flex-1" />}>
        <Context />
      </Suspense>
    </header>
  );
}

function Context() {
  const path = usePathname() ?? "/";
  const id = useSearchParams().get("id");
  const inside = workspaceRoute(path) && id ? id : null;
  const settings = path.startsWith("/settings");
  return (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-1">
        <BackButton className="lg:-ml-2" />
        {inside ? (
          <span className="min-w-0 lg:hidden">
            <WorkspaceSwitcher id={inside} />
          </span>
        ) : (
          <Link href="/" className="press rounded-xs text-section font-bold tracking-tight text-ink lg:hidden">
            Worship
          </Link>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Bell />
        <IconButton icon="settings" label="설정" href="/settings" pressed={settings} />
      </div>
    </>
  );
}
