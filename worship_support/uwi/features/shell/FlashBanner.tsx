"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { on } from "@/lib/events";
import { takeFlash, type Flash } from "@/lib/flash";
import { announce } from "@/ui/Announcer";
import Banner from "@/ui/Banner";

export default function FlashBanner() {
  const path = usePathname() ?? "/";
  const [message, setMessage] = useState<Flash | null>(null);
  const arrived = useRef(false);
  const banner = useRef<HTMLElement>(null);
  const shown = message !== null && path === message.at;

  useEffect(
    () =>
      on("flash", () => {
        const found = takeFlash();
        arrived.current = false;
        setMessage(found && { ...found, at: found.at ?? window.location.pathname });
      }),
    [],
  );

  useEffect(() => {
    if (!message) return;
    if (path === message.at) arrived.current = true;
    else if (arrived.current) setMessage(null);
  }, [path, message]);

  useEffect(() => {
    if (!shown || !message) return;
    if (message.tone === "critical") banner.current?.focus();
    else announce(message.text);
  }, [shown, message]);

  const dismiss = () => {
    setMessage(null);
    document.getElementById("main")?.focus();
  };

  if (!message || !shown) return null;
  return (
    <div className="mx-auto w-full max-w-page px-4 pt-4 lg:px-6 lg:pt-6">
      <Banner ref={banner} tone={message.tone} title={message.text} onDismiss={dismiss} />
    </div>
  );
}
