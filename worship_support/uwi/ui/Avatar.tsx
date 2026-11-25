import { cx } from "@/lib/cx";

const shifts = [-36, -18, 0, 18, 36];

function shift(seed: string): number {
  let value = 0;
  for (const char of seed) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return shifts[value % shifts.length];
}

export default function Avatar({ name, seed, size = 40, className }: { name: string; seed: string; size?: number; className?: string }) {
  const hue = `calc(var(--w-brand-h) + ${shift(seed)})`;
  return (
    <span
      aria-hidden="true"
      className={cx("grid shrink-0 place-items-center rounded-full font-semibold text-on-accent", className)}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.4),
        backgroundImage: `linear-gradient(135deg, hsl(calc(${hue} + 20) 70% 66%), hsl(calc(${hue} - 16) 72% 52%))`,
      }}
    >
      {name.trim().slice(0, 1)}
    </span>
  );
}
