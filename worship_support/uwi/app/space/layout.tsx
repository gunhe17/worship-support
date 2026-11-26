import { Suspense } from "react";

import WorkspaceTabs from "@/features/space/WorkspaceTabs";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <WorkspaceTabs />
      </Suspense>
      {children}
    </>
  );
}
