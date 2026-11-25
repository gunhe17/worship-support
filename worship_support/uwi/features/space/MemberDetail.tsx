import type { Member } from "@/lib/api";
import { day } from "@/lib/time";
import AdminBadge from "@/ui/AdminBadge";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";

const relationText: Record<Member["relation"], string> = {
  none: "아직 친구가 아니에요",
  sent: "내가 친구 요청을 보냈어요",
  received: "나에게 친구 요청을 보냈어요",
  friend: "친구예요",
  blocked: "차단한 사람이에요",
};

export default function MemberDetail({
  member,
  workspaceId,
  manager,
  onRequestFriend,
  onRemove,
}: {
  member: Member;
  workspaceId: string;
  manager: boolean;
  onRequestFriend: (member: Member) => void;
  onRemove: (member: Member) => void;
}) {
  const removable = manager && !member.me && member.role !== "MANAGER";
  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-body">
        <dt className="text-secondary">역할</dt>
        <dd className="flex items-center gap-2 text-ink">
          {member.role === "MANAGER" ? (
            <>
              <AdminBadge />
              관리자
            </>
          ) : (
            "구성원"
          )}
        </dd>
        {member.person?.email ? (
          <>
            <dt className="text-secondary">이메일</dt>
            <dd className="min-w-0 break-all text-ink">{member.person.email}</dd>
          </>
        ) : null}
        {member.joined_at ? (
          <>
            <dt className="text-secondary">참여</dt>
            <dd className="text-ink">{day(member.joined_at)}</dd>
          </>
        ) : null}
        {member.me ? null : (
          <>
            <dt className="text-secondary">관계</dt>
            <dd className="text-ink">{relationText[member.relation]}</dd>
          </>
        )}
      </dl>

      {member.me ? (
        member.role === "MANAGER" ? null : (
          <Button variant="secondary" href={`/space/participation?id=${workspaceId}`} className="self-start">
            내 참여 설정으로 가기
            <Icon name="arrowRight" size={18} />
          </Button>
        )
      ) : member.relation === "none" ? (
        <Button variant="secondary" onClick={() => onRequestFriend(member)} className="self-start">
          친구 요청 보내기
        </Button>
      ) : member.relation === "received" ? (
        <Button variant="secondary" href="/friends" className="self-start">
          받은 친구 요청 보기
        </Button>
      ) : null}

      {removable ? (
        <div className="border-t border-line pt-6">
          <Button variant="dangerQuiet" onClick={() => onRemove(member)} className="-ml-4">
            워크스페이스에서 내보내기
          </Button>
        </div>
      ) : null}
    </div>
  );
}
