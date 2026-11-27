"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { on } from "@/lib/events";
import { takeFlash, type Flash } from "@/lib/flash";
import Banner from "@/ui/Banner";

export default function FlashBanner() {
  const path = usePathname() ?? "/";
  const [message, setMessage] = useState<Flash | null>(null);
  const arrived = useRef(false);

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

  if (!message || path !== message.at) return null;
  return (
    <div className="mx-auto w-full max-w-page px-4 pt-4 md:px-6 lg:px-10">
      <Banner tone={message.tone} title={message.text} onDismiss={() => setMessage(null)} />
    </div>
  );
}
