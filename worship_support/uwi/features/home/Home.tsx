"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { useShell } from "@/features/shell/ShellContext";
import WorkspaceTile from "@/features/workspaces/WorkspaceTile";
import { api, type Friends, type Me, type ReceivedInvite, type Space } from "@/lib/api";
import { on } from "@/lib/events";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Page from "@/ui/Page";
import SectionHead from "@/ui/SectionHead";
import Skeleton from "@/ui/Skeleton";
import { Empty, Failed } from "@/ui/State";
import useLoad from "@/ui/useLoad";

type HomeData = { me: Me; spaces: Space[]; invites: ReceivedInvite[]; friends: Friends };

export default function Home() {
  const params = useSearchParams();
  const created = params.get("created");
  const { openCode } = useShell();
  const { data, error, loading, reload } = useLoad<HomeData>(async () => {
    const [me, workspaces, friends] = await Promise.all([api.me(), api.workspaces(), api.friends()]);
    return { me, spaces: workspaces.spaces, invites: workspaces.received_invites, friends };
  });

  useEffect(() => {
    if (params.get("code") === "1") openCode(params.get("value"));
  }, [params, openCode]);

  useEffect(() => {
    const offs = [on("workspaces", reload), on("friends", reload), on("notifications", reload)];
    return () => offs.forEach((off) => off());
  }, [reload]);

  const spaces = data?.spaces ?? [];
  const createdSpace = created ? spaces.find((space) => space.id === created) : undefined;
  const shown = (createdSpace ? [createdSpace, ...spaces.filter((space) => space.id !== created)] : spaces).slice(0, 3);
  const invites = data?.invites.length ?? 0;
  const received = data?.friends.received.length ?? 0;
  const pending = invites + received;

  return (
    <Page>
      <section aria-labelledby="home-title" className="relative overflow-hidden rounded-lg border border-line bg-wash p-6 shadow-soft md:p-8">
        <div aria-hidden="true" className="absolute -top-24 -right-16 size-72 rounded-full bg-vivid opacity-25 [mask-image:radial-gradient(closest-side,black,transparent)]" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1 id="home-title" className="text-page-title tracking-tight text-ink">
              {data ? `${data.me.name}님, 반가워요` : loading ? <Skeleton className="h-8 w-56" /> : "Home"}
            </h1>
            {data ? (
              <p className="mt-1.5 text-body text-secondary">
                {spaces.length > 0 ? `워크스페이스 ${spaces.length}곳에 함께하고 있어요` : "아직 함께하는 워크스페이스가 없어요"}
                {pending > 0 ? ` · 확인할 요청이 ${pending}건 있어요` : ""}
              </p>
            ) : null}
            <div className="mt-5 flex flex-wrap gap-2">
              <Button variant="primary" href="/new-space">
                <Icon name="plus" size={18} />새 워크스페이스
              </Button>
              <Button variant="secondary" onClick={() => openCode()}>
                초대 코드로 참여
              </Button>
            </div>
          </div>
          {data && pending > 0 ? (
            <div className="grid shrink-0 grid-cols-2 gap-2 md:w-80">
              {invites > 0 ? <Request href="/invitations" icon="inbox" label="받은 초대" count={invites} /> : null}
              {received > 0 ? <Request href="/friends" icon="people" label="친구 요청" count={received} /> : null}
            </div>
          ) : null}
        </div>
      </section>

      {error && !data ? (
        <div className="mt-8">
          <Failed message={error} onRetry={reload} />
        </div>
      ) : null}

      <section aria-labelledby="home-workspaces" className="mt-10">
        <SectionHead
          id="home-workspaces"
          title="내 워크스페이스"
          count={data ? spaces.length : undefined}
          trailing={
            spaces.length > 0 ? (
              <Button variant="inlineLink" href="/workspaces">
                전체 보기
              </Button>
            ) : null
          }
          className="mb-3"
        />
        {loading && !data ? (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-[74px] rounded-md" />
            ))}
          </div>
        ) : null}
        {data && spaces.length === 0 ? <Empty text="워크스페이스를 만들거나 받은 초대 코드로 참여해 보세요" /> : null}
        {data && spaces.length > 0 ? (
          <ul className="enter-fade grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((space) => (
              <li key={space.id}>
                <WorkspaceTile space={space} highlight={space.id === created} />
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </Page>
  );
}

function Request({ href, icon, label, count }: { href: string; icon: string; label: string; count: number }) {
  return (
    <Link
      href={href}
      className="press flex flex-col gap-3 rounded-md border border-line bg-surface p-4 shadow-soft transition-[border-color] duration-(--w-motion-micro) hover:border-selected-border"
    >
      <span className="flex items-center justify-between">
        <Icon name={icon} size={20} className="text-accent-text" />
        <Icon name="arrowRight" size={16} className="text-muted" />
      </span>
      <span>
        <span className="block text-page-title tracking-tight text-ink tabular-nums">{count}</span>
        <span className="block text-label font-normal text-secondary">{label}</span>
      </span>
    </Link>
  );
}
