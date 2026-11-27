"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import { demoPeople } from "@/lib/demo";
import { say } from "@/lib/messages";
import { safeNext } from "@/lib/route";
import Button from "@/ui/Button";
import Icon from "@/ui/Icon";
import TextInput from "@/ui/TextInput";

export default function Login() {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [develop, setDevelop] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<string | null>(null);

  useEffect(() => {
    api.developAvailable().then(setDevelop);
  }, []);

  const submit = async (as?: { email: string; name: string }) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await api.developLogin(as?.email ?? email, as?.name ?? name);
      window.location.replace(next);
    } catch (failure) {
      setError(say(failure, "로그인하지 못했어요"));
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-hidden="true" className="sidebar-scope relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <p className="text-title-small font-semibold tracking-tight text-fg">Worship</p>
        <div className="max-w-md">
          <p className="text-title-large font-semibold tracking-tight text-fg">
            매주 예배 준비를
            <br />
            한곳에서 함께
          </p>
          <p className="mt-4 text-body text-fg-muted">콘티, 악보, 참고 영상을 팀이 함께 만들고 나눠요.</p>
        </div>
        <span />
      </section>

      <section className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-[400px]">
          <p className="text-title-small font-semibold tracking-tight text-fg lg:hidden">Worship</p>
          <div className="mt-6 rounded-lg border border-line bg-canvas p-6 shadow-resting md:p-8 lg:mt-0">
            <h1 className="text-title-medium tracking-tight text-fg">시작하기</h1>
            <p className="mt-1.5 text-body text-fg-muted">Google 또는 카카오 계정으로 바로 시작해요</p>

            <div className="mt-7 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setPending("Google")}
                className="press flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full border border-line bg-canvas px-5 text-body-strong text-fg shadow-resting transition-[border-color] duration-(--motion-duration-micro) hover:border-line-emphasis"
              >
                <GoogleMark />
                Google로 계속하기
              </button>
              <button
                type="button"
                onClick={() => setPending("카카오")}
                className="press flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full bg-[#FEE500] px-5 text-body-strong text-black/85 transition-[filter] duration-(--motion-duration-micro) hover:brightness-95"
              >
                <KakaoMark />
                카카오로 계속하기
              </button>
            </div>

            {pending ? (
              <p role="status" className="enter-fade mt-4 flex items-start gap-2 rounded-sm bg-neutral-muted px-3.5 py-3 text-body text-fg-muted">
                <Icon name="info" size={18} className="mt-px shrink-0 text-fg-accent" />
                {pending} 로그인은 준비 중이에요.{develop ? " 지금은 아래 개발용 로그인을 써 주세요." : ""}
              </p>
            ) : null}

            {develop ? (
              <details className="group mt-7 border-t border-line pt-5">
                <summary className="flex min-h-touch list-none items-center justify-between text-body-strong text-fg-muted [&::-webkit-details-marker]:hidden">
                  개발용 로그인
                  <Icon name="chevronDown" size={18} className="transition-transform duration-(--motion-duration-micro) group-open:rotate-180" />
                </summary>
                <div className="mt-3 flex flex-col gap-4">
                  <TextInput label="이메일" value={email} onChange={setEmail} placeholder="name@example.com" type="email" name="email" autoComplete="email" />
                  <TextInput label="이름" value={name} onChange={setName} placeholder="처음 들어올 때만 써요" maxLength={30} name="name" error={error} onEnter={() => submit()} />
                  <Button variant="primary" onClick={() => submit()} busy={busy} busyLabel="들어가는 중" disabled={!email.includes("@")} full>
                    들어가기
                  </Button>
                </div>
                <p className="mt-6 mb-2 text-caption text-fg-muted">시연용 사용자</p>
                <ul className="flex flex-wrap gap-1.5">
                  {demoPeople.map((person) => (
                    <li key={person.email}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => submit(person)}
                        title={person.email}
                        className="press min-h-8 rounded-full border border-line px-3 text-body text-fg transition-colors duration-(--motion-duration-micro) hover:border-line-emphasis hover:bg-accent-muted"
                      >
                        {person.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            ) : null}
          </div>
        </div>
      </section>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

function KakaoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#000000" d="M12 3C6.48 3 2 6.5 2 10.82c0 2.8 1.88 5.25 4.7 6.63-.2.76-.74 2.75-.85 3.18-.13.53.2.52.41.38.17-.11 2.67-1.81 3.75-2.55.65.1 1.31.15 1.99.15 5.52 0 10-3.5 10-7.79S17.52 3 12 3z" />
    </svg>
  );
}
