"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

import CodeDialog from "@/features/join/CodeDialog";
import Drawer from "@/features/shell/Drawer";
import FlashBanner from "@/features/shell/FlashBanner";
import GlobalHeader from "@/features/shell/GlobalHeader";
import NotificationPanel from "@/features/shell/NotificationPanel";
import { ShellContext, type ShellState } from "@/features/shell/ShellContext";
import Sidebar from "@/features/shell/Sidebar";
import { api, warm, type Me } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";

const bare = ["/login", "/signup"];
const COLLAPSED_KEY = "worship:sidebar-collapsed";

export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const router = useRouter();

  useEffect(() => {
    const handler = () => {
      if (["/login", "/signup"].some((prefix) => window.location.pathname.startsWith(prefix))) return;
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      router.replace(`/login?next=${next}`);
    };
    window.addEventListener("worship:auth", handler);
    return () => window.removeEventListener("worship:auth", handler);
  }, [router]);

  if (bare.some((prefix) => path.startsWith(prefix))) return <>{children}</>;
  return <Frame>{children}</Frame>;
}

function Frame({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [panel, setPanel] = useState<ShellState["panel"]>(null);
  const [code, setCode] = useState<{ open: boolean; value: string | null }>({ open: false, value: null });
  const [me, setMe] = useState<Me | null>(null);
  const [develop, setDevelop] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem(COLLAPSED_KEY) === "1");
    } catch {
      setCollapsed(false);
    }
    api.developAvailable().then(setDevelop);
    const later = window.setTimeout(() => warm(api.workspaces(), api.friends(), api.notifications(), api.devices()), 600);
    return () => window.clearTimeout(later);
  }, []);

  useEffect(() => {
    setDrawer(false);
    const load = () => api.me().then(setMe).catch(() => undefined);
    void load();
    return on("fresh", load);
  }, [path]);

  const toggle = useCallback(() => {
    setCollapsed((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(COLLAPSED_KEY, next ? "1" : "0");
      } catch {}
      return next;
    });
  }, []);

  const openMenu = useCallback(() => setDrawer(true), []);
  const openCode = useCallback((value?: string | null) => setCode({ open: true, value: value ?? null }), []);
  const state = useMemo<ShellState>(
    () => ({ me, develop, drawer, panel, setPanel, openMenu, openCode }),
    [me, develop, drawer, panel, openMenu, openCode],
  );

  return (
    <ShellContext.Provider value={state}>
      <a
        href="#main"
        className="sr-only z-70 rounded-md bg-canvas px-4 py-3 text-body-strong text-fg shadow-floating focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        본문으로 건너뛰기
      </a>
      <div className="flex min-h-dvh">
        <aside
          aria-label="사이드바"
          className={cx(
            "hidden shrink-0 py-3 pl-3 transition-[width] duration-(--motion-duration-short) lg:block",
            collapsed ? "w-sidebar-collapsed" : "w-sidebar",
          )}
        >
          <div className="sticky top-3 flex h-[calc(100dvh-calc(var(--spacing)*6))] overflow-hidden rounded-lg shadow-floating">
            <Sidebar collapsed={collapsed} onToggle={toggle} />
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <GlobalHeader />
          <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
            <FlashBanner />
            {children}
          </main>
        </div>
      </div>
      <Drawer open={drawer} onClose={() => setDrawer(false)} />
      <NotificationPanel open={panel === "notifications"} onClose={() => setPanel(null)} />
      <CodeDialog open={code.open} initial={code.value} onClose={() => setCode({ open: false, value: null })} />
    </ShellContext.Provider>
  );
}
