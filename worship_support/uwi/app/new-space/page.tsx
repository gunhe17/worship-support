import { Suspense } from "react";

import NewSpace from "@/features/space/NewSpace";

export default function Page() {
  return (
    <Suspense>
      <NewSpace />
    </Suspense>
  );
}
