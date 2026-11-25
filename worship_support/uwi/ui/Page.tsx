import { cx } from "@/lib/cx";

export default function Page({ children, form, className }: { children: React.ReactNode; form?: boolean; className?: string }) {
  return (
    <div className={cx("mx-auto w-full max-w-page px-4 pt-6 pb-16 md:px-6 md:pt-8 lg:px-10", className)}>
      {form ? <div className="max-w-form">{children}</div> : children}
    </div>
  );
}
