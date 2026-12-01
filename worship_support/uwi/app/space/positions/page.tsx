import { Suspense } from "react";

import Positions from "@/features/space/Positions";

export default function Page() {
  return (
    <Suspense>
      <Positions />
    </Suspense>
  );
}
