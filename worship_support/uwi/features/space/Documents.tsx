"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import DocumentRow from "@/features/space/DocumentRow";
import NewDocumentDialog from "@/features/space/NewDocumentDialog";
import ShareDialog from "@/features/space/ShareDialog";
import Unavailable from "@/features/space/Unavailable";
import { api, type Doc, type SpaceDetail } from "@/lib/api";
import { on } from "@/lib/events";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import { RowSkeleton } from "@/ui/Skeleton";
import { Blocked, Empty } from "@/ui/State";
import Surface from "@/ui/Surface";
import useLoad from "@/ui/useLoad";

type Data = { space: SpaceDetail; docs: Doc[] };

export default function Documents() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id") ?? "";
  const [creating, setCreating] = useState(false);
  const [sharing, setSharing] = useState<Doc | null>(null);
  const { data, error, loading, reload } = useLoad<Data>(async () => {
    const [space, docs] = await Promise.all([api.workspace(id), api.documents(id)]);
    return { space, docs };
  }, [id]);

  useEffect(() => on("workspaces", reload), [reload]);
  useEffect(() => {
    if (params.get("new") !== "1" || !data) return;
    setCreating(true);
    router.replace(`/space/documents?id=${id}`);
  }, [params, data, id, router]);

  if (error && !data) {
    return (
      <Page>
        <Unavailable message={error} onRetry={reload} />
      </Page>
    );
  }

  const docs = data?.docs ?? [];
  return (
    <Page>
      <PageHeader
        title="문서"
        count={data ? `${docs.length}개` : undefined}
        description={<Blocked text="문서 열기와 편집" />}
        actions={
          <Button variant="primary" onClick={() => setCreating(true)} disabled={!data}>
            <Icon name="plus" size={20} />새 문서
          </Button>
        }
      />
      {loading && !data ? <RowSkeleton rows={5} /> : null}
      {data && docs.length === 0 ? <Empty text="아직 문서가 없어요" /> : null}
      {data && docs.length > 0 ? (
        <Surface list className="enter-fade">
          {docs.map((doc) => (
            <DocumentRow key={doc.id} doc={doc} onShare={() => setSharing(doc)} />
          ))}
        </Surface>
      ) : null}
      <ShareDialog open={sharing !== null} onClose={() => setSharing(null)} doc={sharing} workspaceId={id} />
      {data ? (
        <NewDocumentDialog open={creating} onClose={() => setCreating(false)} workspace={{ id, name: data.space.name }} onCreated={() => void reload()} />
      ) : null}
    </Page>
  );
}
