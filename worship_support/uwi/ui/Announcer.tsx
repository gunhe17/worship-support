"use client";

import { useEffect, useState } from "react";

let push: ((text: string) => void) | null = null;

export function announce(text: string) {
  push?.(text);
}

export default function Announcer() {
  const [text, setText] = useState("");

  useEffect(() => {
    let timer = 0;
    push = (next) => {
      setText("");
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setText(next), 50);
    };
    return () => {
      push = null;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div role="status" aria-live="polite" className="sr-only">
      {text}
    </div>
  );
}
