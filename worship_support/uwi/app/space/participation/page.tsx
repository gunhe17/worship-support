import { Suspense } from "react";

import Participation from "@/features/space/Participation";

export default function Page() {
  return (
    <Suspense>
      <Participation />
    </Suspense>
  );
}
