import type { Member } from "@/lib/api";

export type Position = { id: string; name: string; holders: string[] };

const seeds = ["교사", "장로", "총무", "서기"];
const store = new Map<string, Position[]>();
const listeners = new Set<() => void>();

export function positionsOf(workspaceId: string, members: Member[]): Position[] {
  const found = store.get(workspaceId);
  if (found) return found;
  const ids = members.map((member) => member.id);
  const made = seeds.map((name, index) => ({
    id: `${workspaceId}:${index}`,
    name,
    holders: index === 0 ? ids.filter((_, at) => at % 2 === 0) : index === 1 ? ids.filter((_, at) => at % 3 === 1) : ids.slice(index - 2, index - 1),
  }));
  store.set(workspaceId, made);
  return made;
}

export function updatePositions(workspaceId: string, next: Position[]) {
  store.set(workspaceId, next);
  listeners.forEach((listener) => listener());
}

export function onPositions(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
