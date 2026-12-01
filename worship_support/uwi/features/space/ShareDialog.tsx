"use client";

import { useEffect, useState } from "react";

import { positionsOf } from "@/features/space/demoPositions";
import { api, type Doc, type Member } from "@/lib/api";
import { cx } from "@/lib/cx";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Check from "@/ui/Check";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import Label from "@/ui/Label";
import ListRow from "@/ui/ListRow";
import Surface from "@/ui/Surface";
import TextInput from "@/ui/TextInput";

type Role = "편집" | "보기";
const grants = new Map<string, { memberId: string; role: Role }[]>();

export default function ShareDialog({ open, onClose, doc, workspaceId }: { open: boolean; onClose: () => void; doc: Doc | null; workspaceId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [role, setRole] = useState<Role>("편집");
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!open) return;
    api.members(workspaceId).then(setMembers).catch(() => setMembers([]));
    setQuery("");
    setFilter(null);
    setChosen([]);
  }, [open, workspaceId]);

  if (!doc) return null;
  const positions = positionsOf(workspaceId, members);
  const given = grants.get(doc.id) ?? [];
  const owner = members.find((member) => !doc.locked && member.person?.name === doc.owner_name) ?? members.find((member) => member.me);
  const open_ = members.filter((member) => member.id !== owner?.id && !given.some((grant) => grant.memberId === member.id));
  const position = positions.find((item) => item.name === filter);
  const shown = open_.filter((member) => (!position || position.holders.includes(member.id)) && (!query || (member.person?.name ?? "").includes(query.trim())));

  const pickPosition = (name: string) => {
    if (filter === name) {
      setFilter(null);
      setChosen([]);
      return;
    }
    const found = positions.find((item) => item.name === name);
    setFilter(name);
    setChosen(open_.filter((member) => found?.holders.includes(member.id)).map((member) => member.id));
  };
  const share = () => {
    grants.set(doc.id, [...given, ...chosen.map((memberId) => ({ memberId, role }))]);
    setChosen([]);
    setFilter(null);
    setTick((tick) => tick + 1);
  };
  const changeRole = (memberId: string, next: Role) => {
    grants.set(doc.id, given.map((grant) => (grant.memberId === memberId ? { ...grant, role: next } : grant)));
    setTick((tick) => tick + 1);
  };
  const remove = (memberId: string) => {
    grants.set(doc.id, given.filter((grant) => grant.memberId !== memberId));
    setTick((tick) => tick + 1);
  };
  const nameOf = (memberId: string) => members.find((member) => member.id === memberId);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`"${doc.name}" 공유`}
      footer={
        <>
          <Button onClick={onClose}>닫기</Button>
          <Button variant="primary" onClick={share} disabled={chosen.length === 0}>
            {chosen.length > 0 ? `${chosen.length}명에게 ${role} 권한 주기` : "공유"}
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <TextInput label="사람 찾기" labelHidden search value={query} onChange={setQuery} placeholder="이름으로 찾기" />
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-caption text-fg-muted">직분으로 고르기</span>
          {positions.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={filter === item.name}
              onClick={() => pickPosition(item.name)}
              className={cx(
                "inline-flex h-7 items-center gap-1.5 rounded-full border px-3 text-body transition-colors duration-(--motion-duration-micro)",
                filter === item.name ? "border-line-accent bg-accent-muted font-semibold text-fg-accent" : "border-line bg-canvas text-fg hover:bg-transparent-hover",
              )}
            >
              {item.name}
              <span className="text-caption text-fg-muted">{item.holders.length}</span>
            </button>
          ))}
        </div>
        <Surface list className="max-h-60 overflow-y-auto">
          {shown.length === 0 ? <p className="px-4 py-3 text-body text-fg-muted">고를 사람이 없어요</p> : null}
          {shown.map((member) => {
            const on = chosen.includes(member.id);
            return (
              <ListRow
                key={member.id}
                leading={<Check checked={on} />}
                title={member.person?.name ?? ""}
                meta={positions.filter((item) => item.holders.includes(member.id)).map((item) => item.name).join(" · ") || member.person?.email || undefined}
                selected={on}
                onClick={() => setChosen(on ? chosen.filter((value) => value !== member.id) : [...chosen, member.id])}
              />
            );
          })}
        </Surface>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-start gap-2 text-body text-fg-muted">
            <Icon name="info" size={16} className="mt-0.5 shrink-0" />
            고른 사람마다 권한이 하나씩 생기고, 직분이 바뀌어도 그대로예요.
          </p>
          <div role="radiogroup" aria-label="줄 권한" className="flex gap-1">
            {(["편집", "보기"] as Role[]).map((item) => (
              <Button key={item} size="small" variant={role === item ? "primary" : "default"} onClick={() => setRole(item)}>
                {item}
              </Button>
            ))}
          </div>
        </div>

        <h3 className="mt-2 text-body-strong text-fg">액세스 권한이 있는 사용자</h3>
        <Surface list>
          {owner ? (
            <ListRow leading={<Avatar size={32} />} title={owner.person?.name ?? ""} meta={owner.person?.email ?? undefined} trailing={<Label>소유자</Label>} />
          ) : null}
          {given.map((grant) => {
            const member = nameOf(grant.memberId);
            return (
              <ListRow
                key={grant.memberId}
                leading={<Avatar size={32} />}
                title={member?.person?.name ?? ""}
                meta={member?.person?.email ?? undefined}
                trailing={
                  <>
                    {(["편집", "보기"] as Role[]).map((item) => (
                      <Button key={item} size="small" variant={grant.role === item ? "default" : "invisible"} onClick={() => changeRole(grant.memberId, item)}>
                        {item}
                      </Button>
                    ))}
                    <Button size="small" variant="invisible" onClick={() => remove(grant.memberId)}>
                      회수
                    </Button>
                  </>
                }
              />
            );
          })}
        </Surface>
      </div>
    </Dialog>
  );
}
