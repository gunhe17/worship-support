"use client";

import { useState } from "react";

import AdminBadge from "@/ui/AdminBadge";
import Button from "@/ui/Button";
import Check from "@/ui/Check";
import Dialog from "@/ui/Dialog";
import Icon from "@/ui/Icon";
import IconButton from "@/ui/IconButton";
import ListRow, { Name } from "@/ui/ListRow";
import Banner from "@/ui/Banner";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import Popup, { type Confirm } from "@/ui/Popup";
import SectionHead from "@/ui/SectionHead";
import { RowSkeleton } from "@/ui/Skeleton";
import { Blocked, Empty, Failed } from "@/ui/State";
import Surface from "@/ui/Surface";
import Tabs from "@/ui/Tabs";
import TextInput from "@/ui/TextInput";
import { flash } from "@/lib/flash";
import { announce } from "@/ui/Announcer";

export default function DesignCheck() {
  const [dialog, setDialog] = useState(false);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  const [text, setText] = useState("");
  const [code, setCode] = useState("123456");
  const [checked, setChecked] = useState(true);
  const [tab, setTab] = useState<"a" | "b">("a");
  return (
    <Page>
      <PageHeader title="부품 점검" count="개발용" description={<Blocked text="이 화면은 운영 빌드에서 열리지 않아요" />} />
      <div className="flex flex-col gap-10">
        <section>
          <SectionHead title="버튼" className="mb-3" />
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="primary">저장</Button>
            <Button variant="default">취소</Button>
            <Button variant="invisible">다시 보내기</Button>
            <Button variant="danger">삭제</Button>
            <Button variant="danger">내보내기</Button>
            <Button variant="link">전체 보기</Button>
            <Button variant="primary" disabled>
              누를 수 없음
            </Button>
            <Button variant="primary" busy busyLabel="저장하는 중">
              저장
            </Button>
            <Button variant="primary" size="small">
              수락
            </Button>
            <IconButton icon="bell" label="알림" />
          </div>
        </section>
        <section>
          <SectionHead title="목록 줄" className="mb-3" />
          <Surface list>
            <ListRow title={<Name name="김도윤" email="b@example.test" duplicate />} meta="친구" trailing={<Icon name="chevronRight" size={20} className="text-fg-muted" />} onClick={() => undefined} />
            <ListRow title="최지우" meta="선택된 줄" selected onClick={() => undefined} />
            <ListRow title="이서연" onClick={() => setChecked(!checked)} trailing={<Check checked={checked} />} />
            <ListRow href="#" title={<><span>청년부 찬양팀</span><AdminBadge /></>} meta="내가 관리 · 구성원 8명" />
            <ListRow leading={<Icon name="lock" size={20} />} title="리더 회의 메모" meta="권한 없음" />
          </Surface>
        </section>
        <Banner tone="info" icon="inbox" title="받은 초대 2건" actions={<Button size="small" href="#">확인하기</Button>} />
        <section className="flex flex-col gap-4">
          <SectionHead title="입력칸" />
          <TextInput label="워크스페이스 이름" value={text} onChange={setText} placeholder="예: 청년부 찬양팀" hint="20자까지 쓸 수 있어요" maxLength={20} />
          <TextInput label="이름" value="같은 이름" onChange={() => undefined} error="같은 이름의 워크스페이스에 이미 참여하고 있어요" />
          <TextInput label="초대 코드" value={code} onChange={setCode} code />
          <TextInput label="찾기" labelHidden value="" onChange={() => undefined} search placeholder="이름이나 이메일로 찾기" />
          <Tabs label="예시" idPrefix="lab" value={tab} onChange={setTab} tabs={[{ value: "a", label: "친구" }, { value: "b", label: "이메일" }]} />
        </section>
        <section className="flex flex-col gap-4">
          <SectionHead title="불러오는 중 · 빈 화면 · 오류" />
          <RowSkeleton rows={2} />
          <Empty text="아직 친구가 없어요" action="친구 추가" onAction={() => undefined} />
          <Failed message="연결이 끊겼어요. 잠시 뒤 다시 시도해 주세요" onRetry={() => undefined} />
        </section>
        <div className="flex flex-wrap gap-3">
          <Button variant="default" onClick={() => setDialog(true)}>
            대화상자 열기
          </Button>
          <Button
            variant="default"
            onClick={() => setConfirm({ title: "‘새벽기도 반주팀’ 워크스페이스에 참여할까요?", action: "참여하기", run: async () => announce("참여했어요") })}
          >
            확인 창 열기
          </Button>
          <Button variant="default" onClick={() => flash("초대를 보냈어요")}>
            배너
          </Button>
          <Button variant="default" onClick={() => flash("연결이 끊겼어요", "critical")}>
            오류 배너
          </Button>
        </div>
      </div>
      <Dialog
        open={dialog}
        onClose={() => setDialog(false)}
        title="초대 코드로 참여"
        description="초대 메일에 있는 6자리 숫자를 입력해 주세요"
        footer={
          <>
            <Button variant="default" onClick={() => setDialog(false)} className="w-full md:w-auto">
              취소
            </Button>
            <Button variant="primary" onClick={() => setDialog(false)} className="w-full md:w-auto">
              확인
            </Button>
          </>
        }
      >
        <TextInput label="초대 코드" labelHidden value={code} onChange={setCode} code />
      </Dialog>
      <Popup confirm={confirm} onClose={() => setConfirm(null)} />
    </Page>
  );
}
