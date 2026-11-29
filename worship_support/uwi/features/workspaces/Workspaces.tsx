"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useShell } from "@/features/shell/ShellContext";
import WorkspaceCard, { WorkspaceCardSkeleton } from "@/features/workspaces/WorkspaceCard";
import { api, type ReceivedInvite, type Space } from "@/lib/api";
import { cx } from "@/lib/cx";
import { on } from "@/lib/events";
import AdminBadge from "@/ui/AdminBadge";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Banner from "@/ui/Banner";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import { Empty, Failed } from "@/ui/State";
import TextInput from "@/ui/TextInput";
import useLoad from "@/ui/useLoad";

type Data = { spaces: Space[]; received_invites: ReceivedInvite[] };

function matches(space: Space, query: string): boolean {
  return space.name.toLocaleLowerCase("ko").includes(query.toLocaleLowerCase("ko"));
}

type Order = "joined" | "name" | "members" | "managed";

const ORDER_KEY = "worship:workspace-order";

const orders: Record<Order, string> = {
  joined: "참여순",
  name: "이름순",
  members: "구성원순",
  managed: "관리 우선",
};

function sorted(list: Space[], order: Order): Space[] {
  if (order === "joined") return list;
  const copy = [...list];
  if (order === "name") copy.sort((a, b) => a.name.localeCompare(b.name, "ko"));
  if (order === "members") copy.sort((a, b) => b.member_count - a.member_count);
  if (order === "managed") copy.sort((a, b) => Number(b.role === "MANAGER") - Number(a.role === "MANAGER"));
  return copy;
}

export default function Workspaces() {
  const router = useRouter();
  const { openCode } = useShell();
  const { data, error, loading, reload } = useLoad<Data>(() => api.workspaces());
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const search = useRef<HTMLInputElement>(null);
  const [order, setOrder] = useState<Order>("joined");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(ORDER_KEY);
      if (saved && saved in orders) setOrder(saved as Order);
    } catch {}
  }, []);

  const pickOrder = (value: Order) => {
    setOrder(value);
    try {
      window.localStorage.setItem(ORDER_KEY, value);
    } catch {}
  };

  useEffect(() => on("workspaces", reload), [reload]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("focus") === "1") search.current?.focus();
  }, []);

  const spaces = data?.spaces ?? [];
  const text = query.trim();
  const suggestions = text ? spaces.filter((space) => matches(space, text)).slice(0, 6) : [];
  const listOpen = open && text.length > 0;
  const results = sorted(submitted !== null ? spaces.filter((space) => matches(space, submitted)) : spaces, order);

  const keyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current + 1) % suggestions.length);
    } else if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((current) => (current <= 0 ? suggestions.length - 1 : current - 1));
    } else if (event.key === "Enter" && !event.nativeEvent.isComposing) {
      event.preventDefault();
      if (listOpen && active >= 0 && suggestions[active]) {
        router.push(`/space?id=${suggestions[active].id}`);
        return;
      }
      setSubmitted(text || null);
      setOpen(false);
      setActive(-1);
    } else if (event.key === "Escape") {
      if (listOpen) {
        event.preventDefault();
        setOpen(false);
        setActive(-1);
      } else if (query) {
        event.preventDefault();
        setQuery("");
      }
    }
  };

  const clear = () => {
    setQuery("");
    setSubmitted(null);
    setOpen(false);
    setActive(-1);
  };

  return (
    <div className="stage min-h-[calc(100dvh-var(--spacing-header))]">
      <div aria-hidden="true" className="backdrop spaces-backdrop" />
      <Page>
        <PageHeader
          title="전체 워크스페이스"
          count={data ? `${spaces.length}개` : undefined}
          actions={
            <>
              <Button variant="default" onClick={() => openCode()}>
                초대 코드로 참여
              </Button>
              <Button variant="primary" href="/new-space">
                <Icon name="plus" size={20} />새 워크스페이스
              </Button>
            </>
          }
        />

        {data && data.received_invites.length > 0 ? (
          <div className="mb-8 md:max-w-form">
            <Banner tone="info" icon="inbox" title={`받은 초대 ${data.received_invites.length}건`} actions={<Button size="small" href="/invitations">확인하기</Button>} />
          </div>
        ) : null}

        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {submitted !== null ? (
            <p className="flex flex-wrap items-center gap-x-3 text-body text-fg" aria-live="polite">
              <span>
                ‘<strong className="font-semibold">{submitted}</strong>’ 검색 결과 {results.length}개
              </span>
              <Button variant="link" onClick={clear}>
                검색 지우기
              </Button>
            </p>
          ) : (
            <div className="flex items-center gap-3">
              <h2 className="text-title-small text-fg">모든 워크스페이스</h2>
              <label className="relative inline-flex items-center">
                <span className="sr-only">정렬</span>
                <select
                  value={order}
                  onChange={(event) => pickOrder(event.target.value as Order)}
                  className="press min-h-control-compact cursor-pointer appearance-none rounded-control border border-line bg-canvas py-1 pr-8 pl-3 text-body-strong font-medium text-fg transition-colors duration-(--motion-duration-micro) hover:border-line-emphasis"
                >
                  {Object.entries(orders).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <Icon name="chevronDown" size={16} className="pointer-events-none absolute right-2.5 text-fg-muted" />
              </label>
            </div>
          )}
          <div
            className="relative w-full md:w-panel"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
            }}
          >
            <TextInput
              ref={search}
              label="워크스페이스 검색"
              labelHidden
              search
              value={query}
              onChange={(value) => {
                setQuery(value);
                setOpen(true);
                setActive(-1);
              }}
              onKeyDown={keyDown}
              placeholder="워크스페이스 이름으로 찾기"
              name="workspace-search"
              role="combobox"
              ariaExpanded={listOpen}
              ariaControls="workspace-suggestions"
              ariaActiveDescendant={listOpen && active >= 0 ? `workspace-suggestion-${active}` : undefined}
              ariaAutoComplete="list"
            />
            {listOpen ? (
              <div className="absolute top-full right-0 left-0 z-30 mt-2 overflow-hidden rounded-md border border-line bg-canvas shadow-floating">
                {suggestions.length === 0 ? (
                  <p className="px-4 py-3 text-body text-fg-muted">일치하는 워크스페이스가 없어요</p>
                ) : (
                  <ul id="workspace-suggestions" role="listbox" aria-label="검색 후보">
                    {suggestions.map((space, index) => (
                      <li
                        key={space.id}
                        id={`workspace-suggestion-${index}`}
                        role="option"
                        aria-selected={index === active}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => router.push(`/space?id=${space.id}`)}
                        className={cx("flex min-h-control cursor-pointer items-center gap-2 px-4 py-2", index === active ? "bg-accent-muted" : "hover:bg-transparent-hover")}
                      >
                        <span className="truncate text-body text-fg">{space.name}</span>
                        {space.role === "MANAGER" ? <AdminBadge /> : null}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : null}
          </div>
        </div>

        {loading && !data ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <WorkspaceCardSkeleton key={index} />
            ))}
          </div>
        ) : null}
        {error && !data ? <Failed message={error} onRetry={reload} /> : null}
        {data && spaces.length === 0 ? <Empty text="아직 참여한 워크스페이스가 없어요" /> : null}
        {data && spaces.length > 0 && results.length === 0 ? <Empty text={`‘${submitted}’와 일치하는 워크스페이스가 없어요`} description="다른 이름으로 찾아 보세요" /> : null}
        {data && results.length > 0 ? (
          <ul className="enter-fade grid auto-rows-fr gap-4 md:grid-cols-2 xl:grid-cols-3">
            {results.map((space) => (
              <li key={space.id}>
                <WorkspaceCard space={space} />
              </li>
            ))}
          </ul>
        ) : null}
      </Page>
    </div>
  );
}
