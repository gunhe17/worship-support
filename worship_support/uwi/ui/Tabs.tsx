"use client";

import { useRef } from "react";

import { cx } from "@/lib/cx";

export default function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  idPrefix,
}: {
  tabs: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  idPrefix: string;
}) {
  const buttons = useRef<Array<HTMLButtonElement | null>>([]);
  const move = (index: number) => {
    const next = (index + tabs.length) % tabs.length;
    onChange(tabs[next].value);
    buttons.current[next]?.focus();
  };
  return (
    <div role="tablist" aria-label={label} className="flex h-control rounded-control border border-line bg-track text-body">
      {tabs.map((tab, index) => {
        const active = tab.value === value;
        const divider = index < tabs.length - 1 && !active && tabs[index + 1].value !== value;
        return (
          <button
            key={tab.value}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab.value}`}
            aria-selected={active}
            aria-controls={`${idPrefix}-panel-${tab.value}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(event) => {
              const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              move(next);
            }}
            className={cx(
              "group press touch-target relative -my-px flex-1 rounded-control not-last:mr-px",
              active ? "border border-line bg-knob px-3 font-semibold text-fg" : "p-1 text-fg",
              divider && "after:absolute after:inset-y-2 after:-right-0.5 after:w-px after:bg-line",
            )}
          >
            {active ? (
              tab.label
            ) : (
              <span className="flex h-full items-center justify-center rounded-segment px-2 transition-colors duration-(--motion-duration-short) ease-(--motion-easing-move) group-hover:bg-track-hover group-active:bg-track-active">
                {tab.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
