"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { api } from "@/lib/api";
import { cx } from "@/lib/cx";
import Button from "@/ui/Button";
import Check from "@/ui/Check";
import Icon from "@/ui/Icon";
import TextInput from "@/ui/TextInput";

type Step = "phone" | "taken" | "terms" | "name";
const order: Step[] = ["phone", "terms", "name"];
const terms = [
  { key: "terms", label: "서비스 이용약관" },
  { key: "privacy", label: "개인정보 수집·이용" },
  { key: "age", label: "만 14세 이상입니다" },
];

export default function Signup() {
  const provider = useSearchParams().get("provider") ?? "카카오";
  const [step, setStep] = useState<Step>("phone");
  const [phone, setPhone] = useState("010-1234-5678");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [agreed, setAgreed] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const at = order.indexOf(step === "taken" ? "phone" : step);

  const verify = () => {
    if (!/^\d{6}$/.test(code)) return setError("문자로 받은 6자리를 입력하세요");
    setError(null);
    setStep(code === "000000" ? "taken" : "terms");
  };
  const [busy, setBusy] = useState(false);
  const finish = async () => {
    if (!name.trim()) return setError("이름을 입력하세요");
    setError(null);
    setBusy(true);
    try {
      await api.developLogin(`signup-${Date.now()}@w.kr`, name.trim());
      window.location.replace("/");
    } catch {
      setError("가입하지 못했어요. 잠시 뒤 다시 시도하세요");
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-hidden="true" className="night-scope brand-night relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <p className="text-login-brand tracking-tight text-fg">Worship</p>
        <div className="max-w-md">
          <p className="text-login-hero tracking-tight text-fg">
            세 단계면
            <br />
            시작할 수 있어요
          </p>
          <p className="mt-4 text-body text-fg-muted">다 마쳐야 계정이 만들어져요. 중간에 멈추면 아무것도 남지 않아요.</p>
        </div>
        <span />
      </section>

      <section className="flex items-center justify-center bg-login-glow px-4 py-16">
        <div className="w-full max-w-100">
          <div className="rounded-login border border-line bg-canvas p-6 shadow-login md:p-8">
            <div className="mb-6 flex gap-1.5" aria-label={`${at + 1}/3 단계`}>
              {order.map((item, index) => (
                <span key={item} className={cx("h-1 flex-1 rounded-full", index <= at ? "bg-accent" : "bg-neutral-muted")} />
              ))}
            </div>

            {step === "phone" ? (
              <>
                <h1 className="text-login-title tracking-tight text-fg">휴대폰 번호 인증</h1>
                <p className="mt-1.5 text-body text-fg-muted">{provider} 계정 확인을 마쳤어요. 본인 확인에만 쓰고 다른 사람에게 보이지 않아요.</p>
                <div className="mt-7 flex flex-col gap-4">
                  <TextInput label="휴대폰 번호" value={phone} onChange={setPhone} type="tel" />
                  {sent ? <TextInput label="인증 코드" value={code} onChange={setCode} code maxLength={6} hint="10분 안에 입력하세요. 5번 틀리면 다시 받아야 해요. (시연: 000000 = 이미 가입된 번호)" error={error} onEnter={verify} autoFocus /> : null}
                  <Button variant="primary" full onClick={sent ? verify : () => setSent(true)}>
                    {sent ? "확인" : "인증 코드 받기"}
                  </Button>
                </div>
              </>
            ) : null}

            {step === "taken" ? (
              <>
                <h1 className="text-login-title tracking-tight text-fg">이미 가입된 번호예요</h1>
                <p className="mt-1.5 text-body text-fg-muted">이 번호로 가입한 계정이 있어요. 같은 사람이 계정을 둘 만들지 않도록, 그 계정에 {provider} 로그인을 더해요.</p>
                <div className="mt-6 flex items-center gap-3 rounded-sm bg-canvas-inset px-4 py-3">
                  <Icon name="person" size={20} className="shrink-0 text-fg-muted" />
                  <span className="min-w-0">
                    <span className="block text-body-strong text-fg">Google로 가입한 계정</span>
                    <span className="block text-body text-fg-muted">m•••@gmail.com</span>
                  </span>
                </div>
                <div className="mt-6 flex flex-col gap-2.5">
                  <Button variant="primary" full href="/login">
                    그 계정으로 로그인해 {provider} 연결하기
                  </Button>
                  <Button full onClick={() => { setStep("phone"); setCode(""); setSent(false); }}>
                    다른 번호로 인증하기
                  </Button>
                </div>
              </>
            ) : null}

            {step === "terms" ? (
              <>
                <h1 className="text-login-title tracking-tight text-fg">약관 동의</h1>
                <p className="mt-1.5 text-body text-fg-muted">필수 세 가지에 동의하면 다음으로 넘어가요.</p>
                <div className="mt-6 overflow-hidden rounded-md border border-line">
                  <button
                    type="button"
                    onClick={() => setAgreed(agreed.length === terms.length ? [] : terms.map((item) => item.key))}
                    className="flex min-h-touch w-full items-center gap-3 border-b border-line bg-canvas-inset px-4 text-left text-body-strong text-fg"
                  >
                    <Check checked={agreed.length === terms.length} />
                    모두 동의
                  </button>
                  {terms.map((item) => {
                    const on = agreed.includes(item.key);
                    return (
                      <div key={item.key} className="flex min-h-touch items-center gap-3 px-4">
                        <button type="button" onClick={() => setAgreed(on ? agreed.filter((value) => value !== item.key) : [...agreed, item.key])} className="flex flex-1 items-center gap-3 text-left text-body text-fg">
                          <Check checked={on} />
                          {item.label} <span className="text-fg-muted">(필수)</span>
                        </button>
                        {item.key !== "age" ? <Button variant="invisible" size="small">보기</Button> : null}
                      </div>
                    );
                  })}
                </div>
                <p className="mt-3 text-caption text-fg-muted">개인정보 처리방침 · 2026년 11월 1일 시행본. 보여 드린 버전에 동의한 것으로 남아요.</p>
                {error ? <p className="mt-3 text-body text-fg-danger">{error}</p> : null}
                <Button variant="primary" full className="mt-6" onClick={() => (agreed.length === terms.length ? (setError(null), setStep("name")) : setError("필수 항목에 모두 동의해야 해요"))}>
                  동의하고 계속
                </Button>
              </>
            ) : null}

            {step === "name" ? (
              <>
                <h1 className="text-login-title tracking-tight text-fg">이름 입력</h1>
                <p className="mt-1.5 text-body text-fg-muted">공간 구성원에게 보이는 이름이에요. 실명을 권장해요.</p>
                <div className="mt-7 flex flex-col gap-4">
                  <TextInput label="이름" value={name} onChange={setName} maxLength={30} error={error} onEnter={finish} autoFocus />
                  <Button variant="primary" full onClick={finish} busy={busy} busyLabel="가입하는 중">
                    가입하고 시작하기
                  </Button>
                </div>
              </>
            ) : null}

          </div>
        </div>
      </section>
    </main>
  );
}
