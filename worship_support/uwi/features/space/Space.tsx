"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import DocumentRow from "@/features/space/DocumentRow";
import NewDocumentDialog from "@/features/space/NewDocumentDialog";
import Unavailable from "@/features/space/Unavailable";
import { api, type Doc, type SpaceDetail } from "@/lib/api";
import { on } from "@/lib/events";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import IconButton from "@/ui/IconButton";
import Page from "@/ui/Page";
import SectionHead from "@/ui/SectionHead";
import Skeleton, { RowSkeleton } from "@/ui/Skeleton";
import { Empty } from "@/ui/State";
import Surface from "@/ui/Surface";
import useLoad from "@/ui/useLoad";

type Data = { space: SpaceDetail; docs: Doc[] };

export default function Space() {
  const router = useRouter();
  const id = useSearchParams().get("id");

  useEffect(() => {
    if (!id) router.replace("/workspaces");
  }, [id, router]);

  if (!id) return null;
  return <WorkspaceHome key={id} id={id} />;
}

function Welcome({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  return (
    <section aria-labelledby="welcome-title" className="celebrate relative mb-6 overflow-hidden rounded-lg border border-line-accent bg-wash p-6 shadow-resting md:p-7">
      <div aria-hidden="true" className="absolute -top-10 -right-10 size-48 rounded-full bg-vivid opacity-30 [mask-image:radial-gradient(closest-side,black,transparent)]" />
      <div className="relative flex items-start gap-4">
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-vivid text-on-emphasis shadow-resting">
          <Icon name="sparkle" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-body-strong text-fg-accent">새 워크스페이스</p>
          <h2 id="welcome-title" className="mt-0.5 text-title-small break-words text-fg">
            ‘{name}’ 워크스페이스가 준비됐어요
          </h2>
          <p className="mt-1 text-body text-fg-muted">내가 관리자예요. 함께할 사람을 초대하고 첫 문서를 만들어 보세요</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="primary" size="compact" href={`/space/manage?id=${id}&invite=1`}>
              <Icon name="userPlus" size={18} />
              초대하기
            </Button>
            <Button variant="secondary" size="compact" onClick={onClose}>
              확인
            </Button>
          </div>
        </div>
        <IconButton icon="close" label="안내 닫기" onClick={onClose} className="-mt-2 -mr-2" />
      </div>
    </section>
  );
}

function WorkspaceHome({ id }: { id: string }) {
  const router = useRouter();
  const created = useSearchParams().get("created") === "1";
  const [welcome, setWelcome] = useState(created);
  const [creating, setCreating] = useState(false);
  const { data, error, loading, reload } = useLoad<Data>(async () => {
    const [space, docs] = await Promise.all([api.workspace(id), api.documents(id)]);
    return { space, docs };
  }, [id]);

  useEffect(() => on("workspaces", reload), [reload]);

  if (error && !data) {
    return (
      <Page>
        <Unavailable message={error} onRetry={reload} />
      </Page>
    );
  }

  const space = data?.space;
  const docs = data?.docs ?? [];
  return (
    <Page>
      {welcome && space ? (
        <Welcome
          id={id}
          name={space.name}
          onClose={() => {
            setWelcome(false);
            router.replace(`/space?id=${id}`, { scroll: false });
          }}
        />
      ) : null}
      <section aria-labelledby="workspace-name" className="relative flex h-banner-mobile items-end overflow-hidden rounded-lg border border-line bg-wash px-6 pb-6 shadow-resting md:h-banner md:px-8">
        <div aria-hidden="true" className="absolute inset-y-0 right-0 w-1/2 bg-vivid opacity-80 [mask-image:linear-gradient(to_left,black,transparent)]" />
        <div className="relative min-w-0">
          {space ? (
            <h1 id="workspace-name" className="text-title-medium tracking-tight break-words text-banner-fg">
              {space.name}
            </h1>
          ) : (
            <Skeleton className="h-9 w-56 bg-banner-deep" />
          )}
        </div>
      </section>
      {space ? (
        <p className="mt-3 text-body text-fg-muted">
          {space.role === "MANAGER" ? "내가 관리하는 워크스페이스" : `관리자 ${space.manager?.name ?? ""}`} · 구성원 {space.member_count}명
        </p>
      ) : (
        <Skeleton className="mt-3 h-4 w-48" />
      )}

      <nav aria-label="바로가기" className="mt-8 grid grid-cols-1 overflow-hidden rounded-lg border border-line bg-canvas shadow-resting md:grid-cols-3 md:divide-x md:divide-line">
        <Shortcut href={`/space/documents?id=${id}`} icon="doc" label="문서" value={data ? `${docs.length}개` : null} />
        <Shortcut href={`/space/manage?id=${id}`} icon="members" label="구성원" value={space ? `${space.member_count}명` : null} />
        <Shortcut icon="blocks" label="블록" value={null} disabled />
      </nav>

      <section aria-labelledby="recent-docs" className="mt-10">
        <SectionHead
          id="recent-docs"
          title="최근 수정된 문서"
          trailing={
            <div className="flex items-center gap-2">
              <Button variant="quiet" size="compact" onClick={() => setCreating(true)} disabled={!space}>
                <Icon name="plus" size={20} />새 문서
              </Button>
              {docs.length > 0 ? (
                <Button variant="inlineLink" href={`/space/documents?id=${id}`}>
                  전체 보기
                </Button>
              ) : null}
            </div>
          }
          className="mb-3"
        />
        {loading && !data ? <RowSkeleton rows={3} /> : null}
        {data && docs.length === 0 ? <Empty text="아직 문서가 없어요" /> : null}
        {data && docs.length > 0 ? (
          <Surface list className="enter-fade">
            {docs.slice(0, 3).map((doc) => (
              <DocumentRow key={doc.id} doc={doc} />
            ))}
          </Surface>
        ) : null}
      </section>

      {space ? (
        <NewDocumentDialog open={creating} onClose={() => setCreating(false)} workspace={{ id, name: space.name }} onCreated={() => void reload()} />
      ) : null}
    </Page>
  );
}

function Shortcut({ href, icon, label, value, disabled }: { href?: string; icon: string; label: string; value: string | null; disabled?: boolean }) {
  const body = (
    <>
      <Icon name={icon} className={disabled ? "text-fg-muted" : "text-fg-muted"} />
      <span className="min-w-0 flex-1">
        <span className={disabled ? "block text-body-strong text-fg-muted" : "block text-body-strong text-fg"}>{label}</span>
        {disabled ? (
          <span className="text-caption text-fg-muted">준비 중</span>
        ) : value ? (
          <span className="block text-title-medium text-fg">{value}</span>
        ) : (
          <Skeleton className="mt-1 h-6 w-12" />
        )}
      </span>
      {disabled ? null : <Icon name="arrowRight" size={20} className="text-fg-muted transition-transform duration-(--motion-duration-micro) group-hover:translate-x-1 group-hover:text-fg" />}
    </>
  );
  const classes = "flex min-h-row items-center gap-4 px-5 py-4 border-b border-line last:border-b-0 md:border-b-0";
  if (disabled || !href) {
    return (
      <span aria-disabled="true" className={classes}>
        {body}
      </span>
    );
  }
  return (
    <Link href={href} className={`press group ${classes} transition-colors duration-(--motion-duration-micro) hover:bg-accent-muted`}>
      {body}
    </Link>
  );
}
