import { cx } from "@/lib/cx";

type Size = 16 | 20 | 24 | 28 | 32 | 40 | 48 | 64;

export default function Avatar({ size = 20, className }: { size?: Size; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx("block shrink-0 overflow-hidden rounded-full bg-line-emphasis text-canvas ring-1 ring-line-translucent", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor">
        <circle cx="12" cy="9.5" r="4.25" />
        <path d="M2.75 24c0-5.3 4.15-8.75 9.25-8.75S21.25 18.7 21.25 24z" />
      </svg>
    </span>
  );
}
