"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { onPositions, positionsOf, updatePositions, type Position } from "@/features/space/demoPositions";
import Unavailable from "@/features/space/Unavailable";
import { api, type Member, type SpaceDetail } from "@/lib/api";
import Avatar from "@/ui/Avatar";
import Button from "@/ui/Button";
import Check from "@/ui/Check";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import { CounterLabel } from "@/ui/Label";
import ListRow from "@/ui/ListRow";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import { PersonRow } from "@/ui/PeopleRows";
import SectionHead from "@/ui/SectionHead";
import { RowSkeleton } from "@/ui/Skeleton";
import Surface from "@/ui/Surface";
import TextInput from "@/ui/TextInput";
import useLoad from "@/ui/useLoad";

type Data = { space: SpaceDetail; members: Member[] };

export default function Positions() {
  const id = useSearchParams().get("id") ?? "";
  const { data, error, loading, reload } = useLoad<Data>(async () => {
    const [space, members] = await Promise.all([api.workspace(id), api.members(id)]);
    return { space, members };
  }, [id]);
  const [, setTick] = useState(0);
  const [selected, setSelected] = useState(0);
  const [creating, setCreating] = useState(false);
  const [giving, setGiving] = useState(false);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);

  useEffect(() => onPositions(() => setTick((tick) => tick + 1)), []);

  if (error && !data) {
    return (
      <Page>
        <Unavailable message={error} onRetry={reload} />
      </Page>
    );
  }

  const members = data?.members ?? [];
  const positions = data ? positionsOf(id, members) : [];
  const current: Position | undefined = positions[selected];
  const manager = data?.space.role === "MANAGER";
  const holders = members.filter((member) => current?.holders.includes(member.id));
  const others = members.filter((member) => !current?.holders.includes(member.id));

  const save = (next: Position[]) => updatePositions(id, next);
  const create = () => {
    const trimmed = name.trim();
    if (!trimmed) return setNameError("직분 이름을 입력하세요");
    if (positions.some((position) => position.name === trimmed)) return setNameError("같은 이름의 직분이 있어요");
    save([...positions, { id: `${id}:${Date.now()}`, name: trimmed, holders: [] }]);
    setSelected(positions.length);
    setCreating(false);
    setName("");
  };
  const give = () => {
    if (!current) return;
    save(positions.map((position) => (position.id === current.id ? { ...position, holders: [...position.holders, ...chosen] } : position)));
    setGiving(false);
    setChosen([]);
  };
  const end = (memberId: string) => {
    if (!current) return;
    save(positions.map((position) => (position.id === current.id ? { ...position, holders: position.holders.filter((holder) => holder !== memberId) } : position)));
  };

  return (
    <Page>
      <PageHeader
        title="직분"
        count={data ? `${positions.length}개` : undefined}
        description="직분은 문서를 공유할 때 사람을 고르는 데 씁니다. 직분만으로는 문서 권한이 생기지 않아요."
        actions={
          manager ? (
            <Button variant="primary" onClick={() => setCreating(true)}>
              <Icon name="plus" size={20} />새 직분
            </Button>
          ) : null
        }
      />
      {loading && !data ? <RowSkeleton rows={4} /> : null}
      {data ? (
        <div className="enter-fade grid gap-6 md:grid-cols-3">
          <Surface list>
            {positions.map((position, index) => (
              <ListRow
                key={position.id}
                title={position.name}
                selected={index === selected}
                onClick={() => setSelected(index)}
                trailing={<CounterLabel>{position.holders.length}</CounterLabel>}
              />
            ))}
          </Surface>
          {current ? (
            <section className="grid content-start gap-3 md:col-span-2">
              <SectionHead
                title={current.name}
                count={holders.length}
                trailing={
                  manager && others.length > 0 ? (
                    <Button variant="invisible" size="small" onClick={() => setGiving(true)}>
                      <Icon name="userPlus" size={16} />
                      직분 주기
                    </Button>
                  ) : null
                }
              />
              {holders.length > 0 ? (
                <Surface list>
                  {holders.map((member) => (
                    <PersonRow
                      key={member.id}
                      avatar={<Avatar size={40} />}
                      name={<span className="truncate">{member.person?.name ?? ""}</span>}
                      sub={positions.filter((position) => position.holders.includes(member.id)).map((position) => position.name).join(" · ")}
                      buttons
                      actions={
                        manager ? (
                          <Button variant="invisible" size="small" onClick={() => end(member.id)}>
                            직분 끝내기
                          </Button>
                        ) : null
                      }
                    />
                  ))}
                </Surface>
              ) : (
                <Surface>
                  <p className="text-body text-fg-muted">아직 이 직분을 가진 사람이 없어요</p>
                </Surface>
              )}
              <p className="flex items-start gap-2 text-body text-fg-muted">
                <Icon name="info" size={16} className="mt-0.5 shrink-0" />
                직분을 끝내도 그 사람이 받은 문서 권한은 그대로예요. 문서 권한은 문서 소유자가 정해요.
              </p>
            </section>
          ) : null}
        </div>
      ) : null}

      <Dialog
        open={creating}
        onClose={() => setCreating(false)}
        title="새 직분"
        small
        footer={
          <>
            <Button onClick={() => setCreating(false)}>취소</Button>
            <Button variant="primary" onClick={create}>
              만들기
            </Button>
          </>
        }
      >
        <TextInput label="직분 이름" value={name} onChange={(value) => { setName(value); setNameError(null); }} placeholder="예: 교사, 장로, 총무" maxLength={50} error={nameError} onEnter={create} autoFocus />
      </Dialog>

      <Dialog
        open={giving}
        onClose={() => setGiving(false)}
        title={`${current?.name ?? ""} 직분 주기`}
        description="고른 사람에게 직분이 생깁니다. 문서 권한은 생기지 않아요."
        footer={
          <>
            <Button onClick={() => setGiving(false)}>취소</Button>
            <Button variant="primary" onClick={give}>
              {chosen.length > 0 ? `${chosen.length}명에게 주기` : "주기"}
            </Button>
          </>
        }
      >
        <Surface list>
          {others.map((member) => {
            const on = chosen.includes(member.id);
            return (
              <ListRow
                key={member.id}
                leading={<Check checked={on} />}
                title={member.person?.name ?? ""}
                meta={member.person?.email ?? undefined}
                selected={on}
                onClick={() => setChosen(on ? chosen.filter((value) => value !== member.id) : [...chosen, member.id])}
              />
            );
          })}
        </Surface>
      </Dialog>
    </Page>
  );
}
