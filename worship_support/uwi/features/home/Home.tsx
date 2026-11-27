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
  const { openCode, me } = useShell();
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

  return (
    <Page>
      <section aria-labelledby="home-title" className="home-hero relative overflow-hidden rounded-xl p-6 text-on-emphasis shadow-floating md:p-8">
        <div aria-hidden="true" className="home-hero-glow" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-body-strong font-medium text-on-emphasis/70">{today()}</p>
            <h1 id="home-title" className="mt-2 text-title-medium tracking-tight md:text-title-large">
              {greeting()}
              {data?.me.name ?? me?.name ? <span className="enter-fade">, {data?.me.name ?? me?.name}님</span> : null}
            </h1>
            <p className="mt-2 text-body text-on-emphasis/80">{sunday()}</p>
            {data ? (
              <div className="mt-6 flex flex-wrap gap-2">
                <Stat href="/workspaces" icon="spaces" label="워크스페이스" count={spaces.length} />
                {invites > 0 ? <Stat href="/invitations" icon="inbox" label="받은 초대" count={invites} alert /> : null}
                {received > 0 ? <Stat href="/friends" icon="people" label="친구 요청" count={received} alert /> : null}
              </div>
            ) : null}
          </div>
          <Link
            href="/agent"
            className="press group flex shrink-0 items-center gap-4 self-start rounded-xl border border-on-emphasis/20 bg-on-emphasis/10 p-3 pr-5 backdrop-blur-[12px] transition-[background-color,border-color] duration-(--motion-duration-micro) hover:border-on-emphasis/40 hover:bg-on-emphasis/15 lg:self-auto"
          >
            <span aria-hidden="true" className="orb size-14 shrink-0" />
            <span className="min-w-0">
              <span className="block text-body-strong">이번 주 콘티, 같이 짜 볼까요?</span>
              <span className="mt-0.5 flex items-center gap-1 text-body text-on-emphasis/75">
                AI Agent에게 물어보기
                <Icon name="arrowRight" size={16} className="transition-transform duration-(--motion-duration-micro) group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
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
        {data && spaces.length === 0 ? <Empty text="Workspace 메뉴에서 워크스페이스를 만들거나 초대 코드로 참여해 보세요" /> : null}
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

function Stat({ href, icon, label, count, alert }: { href: string; icon: string; label: string; count: number; alert?: boolean }) {
  return (
    <Link
      href={href}
      className="press group inline-flex min-h-control items-center gap-2 rounded-full border border-on-emphasis/20 bg-on-emphasis/10 pr-4 pl-3 text-body-strong font-medium backdrop-blur-[12px] transition-[background-color,border-color] duration-(--motion-duration-micro) hover:border-on-emphasis/40 hover:bg-on-emphasis/15"
    >
      <Icon name={icon} size={16} className="text-on-emphasis/80" />
      {label}
      <span className={alert ? "rounded-full bg-on-emphasis px-2 text-caption font-semibold text-fg-accent tabular-nums" : "font-semibold tabular-nums"}>{count}</span>
      <Icon name="arrowRight" size={14} className="text-on-emphasis/70 transition-transform duration-(--motion-duration-micro) group-hover:translate-x-0.5" />
    </Link>
  );
}

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "늦은 밤이에요";
  if (hour < 12) return "좋은 아침이에요";
  if (hour < 18) return "좋은 오후예요";
  return "좋은 저녁이에요";
}

function today(): string {
  return new Date().toLocaleDateString("ko-KR", { month: "long", day: "numeric", weekday: "long" });
}

function sunday(): string {
  const left = (7 - new Date().getDay()) % 7;
  if (left === 0) return "오늘은 주일이에요. 함께 예배드려요";
  if (left === 1) return "내일은 주일이에요. 마지막 준비를 해 볼까요?";
  return `이번 주일 예배까지 ${left}일 남았어요`;
}
