"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import IconButton from "@/ui/IconButton";

const top = ["/", "/workspaces", "/friends", "/agent", "/login"];
const trail: string[] = [];
let replacing = false;

function parent(path: string, id: string | null): string {
  if (path === "/space") return "/workspaces";
  if (path.startsWith("/space/") && id) return `/space?id=${id}`;
  if (["/invitations", "/new-space", "/join"].includes(path)) return "/workspaces";
  if (path === "/friend-link") return "/friends";
  return "/";
}

export default function BackButton({ className }: { className?: string }) {
  const router = useRouter();
  const path = usePathname() ?? "/";
  const params = useSearchParams();
  const here = `${path}?${params.toString()}`;

  useEffect(() => {
    if (replacing) {
      trail[trail.length - 1] = here;
      replacing = false;
    } else if (trail[trail.length - 2] === here) {
      trail.pop();
    } else if (trail[trail.length - 1] !== here) {
      trail.push(here);
    }
  }, [here]);

  if (top.includes(path)) return null;

  const back = () => {
    if (trail.length > 1) {
      router.back();
      return;
    }
    replacing = true;
    router.replace(parent(path, params.get("id")));
  };

  return <IconButton icon="arrowLeft" label="뒤로" onClick={back} className={className} />;
}
