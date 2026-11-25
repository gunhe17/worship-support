export function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/";
  return next;
}

export function workspaceRoute(path: string): boolean {
  return path === "/space" || path.startsWith("/space/");
}
