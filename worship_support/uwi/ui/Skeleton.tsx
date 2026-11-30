import { cx } from "@/lib/cx";

export default function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cx("skeleton block rounded-xs", className)} />;
}

export function RowSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-busy="true" aria-label="불러오는 중" className="overflow-hidden rounded-md border border-line bg-canvas divide-y divide-line-muted">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex min-h-touch flex-col justify-center gap-2 px-4 py-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      ))}
    </div>
  );
}
