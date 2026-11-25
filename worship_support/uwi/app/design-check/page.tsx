import { notFound } from "next/navigation";

import DesignCheck from "@/design/Check";

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return <DesignCheck />;
}
