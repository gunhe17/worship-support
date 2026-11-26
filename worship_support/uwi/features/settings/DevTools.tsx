"use client";

import { useEffect, useState } from "react";

import { useShell } from "@/features/shell/ShellContext";
import { api } from "@/lib/api";
import { demoPeople } from "@/lib/demo";
import Button from "@/ui/Button";

type Mail = { to: string; subject: string; body: string; sent_at: string };

export default function DevTools({ email }: { email: string | null }) {
  const { openCode } = useShell();
  const [mails, setMails] = useState<Mail[] | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .devMail()
      .then((all) => setMails(all.filter((mail) => mail.to === email)))
      .catch(() => setMails([]));
  }, [email]);

  const switchTo = async (person: { email: string; name: string }) => {
    setBusy(true);
    await api.developLogin(person.email, person.name).catch(() => undefined);
    window.location.href = "/";
  };

  return (
    <section aria-labelledby="dev-tools" className="rounded-md border border-dashed border-line-strong p-6">
      <h2 id="dev-tools" className="text-section text-ink">
        개발용 도구
      </h2>
      <p className="mt-1 text-label font-normal text-secondary">서버가 개발 모드일 때만 보여요</p>
      <h3 className="mt-6 mb-2 text-label text-ink">받은 초대 메일 {mails?.length ?? 0}</h3>
      {mails && mails.length === 0 ? <p className="text-body text-secondary">받은 초대 메일이 없어요</p> : null}
      <ul className="flex flex-col gap-2">
        {(mails ?? []).map((mail) => {
          const code = mail.body.match(/(\d{6})$/)?.[1];
          return (
            <li key={mail.sent_at} className="rounded-sm bg-canvas p-4">
              <p className="text-body-strong text-ink">{mail.subject}</p>
              <p className="mt-1 text-label font-normal break-words text-secondary">{mail.body}</p>
              {code ? (
                <Button variant="secondary" size="compact" onClick={() => openCode(code)} className="mt-3">
                  메일의 코드로 참여하기
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
      <h3 className="mt-6 mb-2 text-label text-ink">다른 사람으로 바꾸기</h3>
      <div className="flex flex-wrap gap-2">
        {demoPeople.map((person) => (
          <Button key={person.email} variant="quiet" size="compact" disabled={busy || person.email === email} onClick={() => switchTo(person)}>
            {person.name} · {person.email}
          </Button>
        ))}
      </div>
    </section>
  );
}
