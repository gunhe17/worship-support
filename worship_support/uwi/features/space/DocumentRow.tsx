import type { Doc } from "@/lib/api";
import { day } from "@/lib/time";
import Icon from "@/ui/Icon";
import Button from "@/ui/Button";
import ListRow from "@/ui/ListRow";

export default function DocumentRow({ doc, onShare }: { doc: Doc; onShare?: () => void }) {
  if (doc.locked) {
    return (
      <ListRow
        leading={<Icon name="lock" size={20} />}
        title={<span className="truncate">{doc.name}</span>}
        meta="권한 없음"
        trailing={<span className="sr-only">제한된 문서</span>}
      />
    );
  }
  return (
    <ListRow
      leading={<Icon name="doc" size={20} />}
      title={<span className="truncate">{doc.name}</span>}
      meta={`${doc.my_role === "OWNER" ? "내가 만듦" : doc.owner_name ?? ""} · ${day(doc.updated_at)} 수정`}
      trailing={
        onShare ? (
          <Button variant="invisible" size="small" onClick={onShare}>
            공유
          </Button>
        ) : undefined
      }
    />
  );
}
