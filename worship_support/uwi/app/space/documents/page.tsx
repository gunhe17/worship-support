import { Suspense } from "react";

import Documents from "@/features/space/Documents";

export default function Page() {
  return (
    <Suspense>
      <Documents />
    </Suspense>
  );
}
