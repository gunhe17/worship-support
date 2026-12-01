"use client";

import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import Page from "@/ui/Page";
import PageHeader from "@/ui/PageHeader";
import Surface from "@/ui/Surface";

export default function MailPreview() {
  return (
    <Page>
      <PageHeader title="메일 미리 보기" description="서비스가 보내는 메일은 초대 메일과 보안 메일 두 가지예요." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Mail subject="고등부 워크스페이스에 초대받았어요" to="minji@gmail.com" toNote="관리자가 입력한 주소">
          <p className="text-body text-fg">
            박지훈님이 <b>고등부</b> 워크스페이스(관리자 박지훈)에 초대했어요. 버튼을 누르고 로그인한 뒤 코드를 입력하세요.
          </p>
          <p className="rounded-md bg-canvas-inset py-3 text-center font-mono text-title-large font-semibold text-fg">482 913</p>
          <Button variant="primary" full>
            초대 열기
          </Button>
          <p className="font-mono text-caption break-all text-fg-muted">
            worship.app/join?invite=<span className="text-fg-accent">7f3c…e21a</span>
          </p>
          <Note>이 코드는 이 초대에서만 쓸 수 있고 7일 뒤 만료돼요. 5번 틀리면 잠겨요.</Note>
          <Foot>들어오면 이름과 이메일이 워크스페이스 구성원에게 보여요.</Foot>
        </Mail>
        <Mail subject="새 로그인 수단이 연결됐어요" to="minji@gmail.com" toNote="처음 연결한 Google의 검증된 주소">
          <p className="text-body text-fg">
            민지님 계정에 <b>카카오</b> 로그인이 연결됐어요.
          </p>
          <Surface list>
            <Line label="시각" value="12월 1일 오후 7:42" />
            <Line label="기기" value="iPhone · Safari" />
          </Surface>
          <Note>본인이 아니라면 설정 › 연결된 계정에서 바로 해제하세요.</Note>
          <Foot>보안 메일은 끌 수 없고 한 계정에 한 통만 보내요. 검증된 주소가 없으면 서비스 안 알림으로만 보내요.</Foot>
        </Mail>
      </div>
    </Page>
  );
}

function Mail({ subject, to, toNote, children }: { subject: string; to: string; toNote: string; children: React.ReactNode }) {
  return (
    <article className="overflow-hidden rounded-md border border-line bg-canvas">
      <header className="border-b border-line bg-canvas-inset px-4 py-3">
        <h2 className="text-body-strong text-fg">{subject}</h2>
        <p className="text-caption text-fg-muted">
          받는 사람 {to} · {toNote}
        </p>
      </header>
      <div className="grid gap-4 p-6">
        <p className="text-body-strong text-fg-accent">Worship</p>
        {children}
      </div>
    </article>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-2.5 text-body">
      <span className="text-fg-muted">{label}</span>
      <span className="text-fg">{value}</span>
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 text-body text-fg-muted">
      <Icon name="info" size={16} className="mt-0.5 shrink-0" />
      {children}
    </p>
  );
}

function Foot({ children }: { children: React.ReactNode }) {
  return <p className="border-t border-line pt-3 text-caption text-fg-muted">{children}</p>;
}
