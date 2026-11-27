"use client";

import { useEffect, useRef, useState } from "react";

import { useShell } from "@/features/shell/ShellContext";
import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";

type Message = { id: number; from: "me" | "agent"; text: string };

const starters = [
  {
    icon: "doc",
    title: "이번 주 콘티 짜기",
    prompt:
      "이번 주일 예배 콘티를 짜고 싶어. 주제는 '감사'이고 찬양은 4곡 정도 생각하고 있어. 밝은 곡으로 시작해서 차분한 곡으로 마무리되게 순서랑 곡을 추천해 줄래?",
  },
  {
    icon: "music",
    title: "곡 키와 BPM 알아보기",
    prompt:
      "'예수 사랑하심은'의 원키랑 BPM을 알고 싶어. 이번 주 인도자가 여성이라 부르기 편하게 키를 바꾼다면 어떤 키가 좋을지도 알려 줘.",
  },
  {
    icon: "list",
    title: "예배 순서 정리하기",
    prompt:
      "다음 주 청년부 예배 순서를 정리해 줘. 찬양, 기도, 말씀, 광고, 축도 순서로 하고 순서마다 걸리는 시간도 나눠 줘. 전체는 1시간 30분 안에 끝나야 해.",
  },
  {
    icon: "banner",
    title: "찬양팀 공지 쓰기",
    prompt:
      "토요일 저녁 7시 찬양팀 연습 공지를 써 줘. 이번 주 곡 목록이랑 악보, 인이어를 챙겨 오라는 내용도 넣어 주고, 너무 딱딱하지 않은 말투로 부탁해.",
  },
];

const lines = [
  "안녕하세요! 오늘도 함께 준비해요",
  "콘티 고민이 있으면 말해 주세요",
  "찬양 키랑 BPM도 찾아 드릴게요",
  "예배 순서, 같이 정리해 볼까요?",
];

const reply = "아직 답할 수 없어요. AI Agent는 준비 중이에요.";

function calm(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function Agent() {
  const { me } = useShell();
  const [text, setText] = useState("");
  const [example, setExample] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [line, setLine] = useState<{ index: number; key: number } | null>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLLIElement>(null);
  const orb = useRef<HTMLSpanElement>(null);
  const ring = useRef<HTMLSpanElement>(null);
  const started = messages.length > 0;
  const ready = text.trim().length > 0;
  const preview = example !== null && !text ? starters[example] : null;

  useEffect(() => {
    document.documentElement.classList.add("night-page");
    return () => document.documentElement.classList.remove("night-page");
  }, []);

  useEffect(() => {
    if (started) end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, started]);

  useEffect(() => {
    if (!line) return;
    const timer = window.setTimeout(() => setLine(null), 2400);
    return () => window.clearTimeout(timer);
  }, [line]);

  function send() {
    const value = text.trim();
    if (!value) return;
    setMessages((list) => [
      ...list,
      { id: list.length, from: "me", text: value },
      { id: list.length + 1, from: "agent", text: reply },
    ]);
    setText("");
    setExample(null);
    input.current?.focus();
  }

  function show(index: number) {
    setExample((current) => (current === index ? null : index));
    input.current?.focus();
  }

  function adopt() {
    if (example === null) return;
    const prompt = starters[example].prompt;
    setText(prompt);
    setExample(null);
    const field = input.current;
    if (!field) return;
    field.focus();
    requestAnimationFrame(() => field.setSelectionRange(prompt.length, prompt.length));
  }

  function follow(event: React.PointerEvent) {
    const element = orb.current;
    if (!element) return;
    const box = element.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - (box.left + box.width / 2)) / 400));
    const y = Math.max(-1, Math.min(1, (event.clientY - (box.top + box.height / 2)) / 400));
    element.style.setProperty("--orb-x", `${32 + x * 16}%`);
    element.style.setProperty("--orb-y", `${26 + y * 16}%`);
  }

  function poke() {
    setLine((current) => ({ index: current ? (current.index + 1) % lines.length : Math.floor(Math.random() * lines.length), key: Date.now() }));
    if (calm()) return;
    orb.current?.animate([{ scale: "1" }, { scale: "1.18 0.86" }, { scale: "0.92 1.08" }, { scale: "1.04 0.97" }, { scale: "1" }], {
      duration: 620,
      easing: "ease-out",
    });
    ring.current?.animate(
      [
        { transform: "scale(0.9)", opacity: 0.7 },
        { transform: "scale(2)", opacity: 0 },
      ],
      { duration: 760, easing: "ease-out" },
    );
  }

  const composer = (
    <div className="relative w-full">
      <div aria-hidden="true" data-active={ready} className="agent-glow pointer-events-none absolute inset-x-8 -bottom-8 h-28" />
      <div className="relative rounded-xl border border-line bg-canvas p-2 shadow-floating transition-colors duration-(--motion-duration-micro) focus-within:border-line-accent">
        <div className="relative flex gap-3 px-3 pt-3">
          <Icon name="sparkle" size={20} className="mt-0.5 shrink-0 text-fg-accent" />
          <label htmlFor="agent-input" className="sr-only">
            AI Agent에게 보낼 메시지
          </label>
          <textarea
            id="agent-input"
            ref={input}
            rows={2}
            value={text}
            aria-describedby={preview ? "agent-example" : undefined}
            onChange={(event) => {
              setText(event.target.value);
              if (event.target.value) setExample(null);
            }}
            onKeyDown={(event) => {
              if (event.key === "Tab" && preview && !event.shiftKey) {
                event.preventDefault();
                adopt();
                return;
              }
              if (event.key === "Escape" && preview) {
                setExample(null);
                return;
              }
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send();
              }
            }}
            className="block max-h-52 min-h-16 w-full resize-none bg-transparent text-body text-fg outline-none [field-sizing:content]"
          />
          {text ? null : preview ? (
            <span id="agent-example" className="enter-fade pointer-events-none absolute top-3 right-3 left-11 text-body text-fg-muted">
              <span className="mr-2 inline-flex rounded-full border border-line px-2 text-caption text-fg-muted">예시</span>
              {preview.prompt}
            </span>
          ) : (
            <span aria-hidden="true" className="pointer-events-none absolute top-3 left-11 text-body text-fg-muted/80">
              콘티부터 곡, 예배 순서까지 <span className="text-fg-muted/50">편하게 물어보세요</span>
            </span>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-neutral-muted/60 p-1.5">
          {preview ? (
            <span className="enter-fade flex min-w-0 items-center gap-1.5">
              <button
                type="button"
                onClick={adopt}
                className="press inline-flex min-h-control-compact items-center gap-1.5 rounded-full bg-accent-muted px-3 text-body-strong font-semibold text-fg-accent transition-colors duration-(--motion-duration-micro) hover:bg-accent-muted"
              >
                이 예시 쓰기
                <kbd className="hidden rounded-xs border border-current/30 px-1 font-sans text-caption md:inline">Tab</kbd>
              </button>
              <button
                type="button"
                onClick={() => setExample(null)}
                className="press inline-flex min-h-control-compact items-center rounded-full px-3 text-body-strong font-medium text-fg-muted transition-colors duration-(--motion-duration-micro) hover:bg-accent-muted hover:text-fg"
              >
                예시 닫기
              </button>
            </span>
          ) : (
            <button
              type="button"
              disabled
              title="준비 중"
              className="inline-flex min-h-control-compact cursor-not-allowed items-center gap-1.5 rounded-full border border-line bg-canvas px-3 text-body-strong font-medium text-fg-muted"
            >
              <Icon name="plus" size={16} />
              파일 첨부
            </button>
          )}
          <button
            type="button"
            aria-label="보내기"
            disabled={!ready}
            onClick={send}
            className={cx(
              "press grid size-icon-button shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-(--motion-duration-micro)",
              ready ? "bg-vivid text-on-emphasis shadow-floating" : "cursor-not-allowed bg-canvas text-fg-muted",
            )}
          >
            <Icon name="arrowUp" size={20} />
          </button>
        </div>
      </div>
      <p className="relative mt-3 text-center text-caption text-fg-muted">AI Agent는 준비 중이에요. 지금은 화면만 볼 수 있어요.</p>
    </div>
  );

  if (!started) {
    return (
      <div data-active={ready} className="stage night-scope -mt-header min-h-dvh pt-header" onPointerMove={follow}>
        <div aria-hidden="true" className="agent-aurora" />
        <div className="mx-auto flex min-h-[calc(100dvh-var(--spacing-header))] w-full max-w-form flex-col items-center justify-center px-4 py-10">
          <div className="relative mb-7">
            {line ? (
              <span
                key={line.key}
                role="status"
                className="enter-pop absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-lg bg-canvas px-3.5 py-2 text-body-strong font-medium whitespace-nowrap text-fg shadow-floating"
              >
                {lines[line.index]}
              </span>
            ) : null}
            <button type="button" aria-label="AI Agent에게 인사하기" onClick={poke} className="orb-button press relative grid size-20 place-items-center rounded-full">
              <span ref={ring} aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full border-2 border-line-accent opacity-0" />
              <span ref={orb} aria-hidden="true" className="orb size-20" />
            </button>
          </div>
          <h1 className="mb-9 text-center text-title-medium tracking-tight md:text-title-large">
            <span className="text-fg-muted">{me ? `${me.name}님, 오늘은 ` : "오늘은 "}</span>
            <span className="text-fg">어떤 예배를 준비할까요?</span>
          </h1>
          {composer}
          <ul aria-label="예시 질문" className="mt-8 flex flex-wrap justify-center gap-2">
            {starters.map((item, index) => (
              <li key={item.title}>
                <button
                  type="button"
                  aria-pressed={example === index}
                  onClick={() => show(index)}
                  className={cx(
                    "press inline-flex min-h-control items-center gap-2 rounded-full border px-4 text-body-strong font-medium shadow-resting backdrop-blur-[12px] transition-[border-color,background-color,translate] duration-(--motion-duration-micro) hover:-translate-y-0.5",
                    example === index ? "border-line-accent bg-accent-muted text-fg-accent" : "border-line bg-canvas/70 text-fg hover:border-line-accent",
                  )}
                >
                  <Icon name={item.icon} size={16} className="text-fg-accent" />
                  {item.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div data-active={ready} className="stage night-scope -mt-header h-dvh pt-header">
      <div aria-hidden="true" className="agent-aurora" />
      <div className="mx-auto flex h-full w-full max-w-form flex-col px-4">
        <h1 className="sr-only">AI Agent</h1>
        <ol className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pt-6 pb-8">
          {messages.map((message) =>
            message.from === "me" ? (
              <li key={message.id} className="enter-fade flex justify-end">
                <p className="max-w-[80%] rounded-lg bg-accent-muted px-4 py-2.5 text-body whitespace-pre-wrap text-fg">{message.text}</p>
              </li>
            ) : (
              <li key={message.id} className="enter-fade flex gap-3">
                <span aria-hidden="true" className="orb size-8 shrink-0" />
                <p className="pt-1.5 text-body text-fg">{message.text}</p>
              </li>
            ),
          )}
          <li ref={end} aria-hidden="true" />
        </ol>
        <div className="shrink-0 pt-2 pb-4">{composer}</div>
      </div>
    </div>
  );
}
