import { Suspense } from "react";

import Signup from "@/features/auth/Signup";

export default function Page() {
  return (
    <Suspense>
      <Signup />
    </Suspense>
  );
}
