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
      <section aria-hidden="true" className="night-scope brand-night relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <p className="text-login-brand tracking-tight text-fg">Worship</p>
        <div className="max-w-md">
          <p className="text-login-hero tracking-tight text-fg">
            매주 예배 준비를
            <br />
            한곳에서 함께
          </p>
          <p className="mt-4 text-body text-fg-muted">콘티, 악보, 참고 영상을 팀이 함께 만들고 나눠요.</p>
        </div>
        <span />
      </section>

      <section className="flex items-center justify-center bg-login-glow px-4 py-16">
        <div className="w-full max-w-100">
          <p className="text-login-brand tracking-tight text-fg lg:hidden">Worship</p>
          <div className="mt-6 rounded-login border border-line bg-canvas p-6 shadow-login md:p-8 lg:mt-0">
            <h1 className="text-login-title tracking-tight text-fg">시작하기</h1>
            <p className="mt-1.5 text-body text-fg-muted">Google·카카오·Apple 계정으로 바로 시작해요</p>

            <div className="mt-7 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => window.location.assign("/signup?provider=Google")}
                className="flex min-h-login-control w-full items-center justify-center gap-2.5 rounded-full border border-line bg-canvas px-5 text-body-strong text-fg shadow-login transition-[border-color] duration-(--motion-duration-micro) hover:border-line-emphasis"
              >
                <GoogleMark />
                Google로 계속하기
              </button>
              <button
                type="button"
                onClick={() => window.location.assign("/signup?provider=카카오")}
                className="flex min-h-login-control w-full items-center justify-center gap-2.5 rounded-full bg-kakao px-5 text-body-strong text-kakao-fg transition-[filter] duration-(--motion-duration-micro) hover:brightness-95"
              >
                <KakaoMark />
                카카오로 계속하기
              </button>
              <button
                type="button"
                onClick={() => window.location.assign("/signup?provider=Apple")}
                className="flex min-h-login-control w-full items-center justify-center gap-2.5 rounded-full bg-fg px-5 text-body-strong text-canvas transition-[filter] duration-(--motion-duration-micro) hover:brightness-125"
              >
                <AppleMark />
                Apple로 계속하기
              </button>
            </div>


            {develop ? (
              <details className="group mt-7 border-t border-line pt-5">
                <summary className="flex min-h-touch list-none items-center justify-between text-login-label font-normal text-fg-muted [&::-webkit-details-marker]:hidden">
                  개발용 로그인
                  <Icon name="chevronDown" size={18} className="transition-transform duration-(--motion-duration-micro) group-open:rotate-180" />
                </summary>
                <div className="mt-3 flex flex-col gap-4">
                  <TextInput required label="이메일" value={email} onChange={setEmail} placeholder="name@example.com" type="email" name="email" autoComplete="email" />
                  <TextInput label="이름" value={name} onChange={setName} placeholder="처음 들어올 때만 써요" maxLength={30} name="name" error={error} onEnter={() => submit()} />
                  <Button variant="primary" onClick={() => submit()} busy={busy} busyLabel="들어가는 중" disabled={!email.includes("@")} full>
                    들어가기
                  </Button>
                </div>
                <p className="mt-6 mb-2 text-caption text-fg-muted">시연용 사용자</p>
                <ul className="flex flex-wrap gap-1.5">
                  {demoPeople.map((person) => (
                    <li key={person.email}>
                      <Button size="small" disabled={busy} onClick={() => submit(person)} title={person.email}>
                        {person.name}
                      </Button>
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
      <path fill="currentColor" d="M12 3C6.48 3 2 6.5 2 10.82c0 2.8 1.88 5.25 4.7 6.63-.2.76-.74 2.75-.85 3.18-.13.53.2.52.41.38.17-.11 2.67-1.81 3.75-2.55.65.1 1.31.15 1.99.15 5.52 0 10-3.5 10-7.79S17.52 3 12 3z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" d="M16.37 12.6c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.19-1.73-1.36-.14-2.65.8-3.34.8-.69 0-1.75-.78-2.88-.76-1.48.02-2.85.86-3.61 2.19-1.54 2.67-.39 6.62 1.11 8.79.73 1.06 1.6 2.25 2.75 2.21 1.1-.04 1.52-.71 2.85-.71 1.33 0 1.71.71 2.88.69 1.19-.02 1.94-1.08 2.67-2.15.84-1.23 1.19-2.42 1.21-2.48-.03-.01-2.32-.89-2.33-3.54zM14.17 6.13c.61-.74 1.02-1.76.91-2.78-.88.04-1.94.59-2.57 1.32-.56.65-1.06 1.69-.93 2.69.98.08 1.98-.5 2.59-1.23z" />
    </svg>
  );
}
