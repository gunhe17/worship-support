import { cx } from "@/lib/cx";

export default function Page({ children, form, className }: { children: React.ReactNode; form?: boolean; className?: string }) {
  return (
    <div className={cx("mx-auto w-full max-w-page p-4 lg:p-6", className)}>
      {form ? <div className="max-w-form">{children}</div> : children}
    </div>
  );
}
