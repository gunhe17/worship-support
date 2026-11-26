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

const reply = "아직 답할 수 없어요. AI Agent는 준비 중이에요.";

export default function Agent() {
  const { me } = useShell();
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLLIElement>(null);
  const started = messages.length > 0;
  const ready = text.trim().length > 0;

  useEffect(() => {
    if (started) end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, started]);

  function send() {
    const value = text.trim();
    if (!value) return;
    setMessages((list) => [
      ...list,
      { id: list.length, from: "me", text: value },
      { id: list.length + 1, from: "agent", text: reply },
    ]);
    setText("");
    input.current?.focus();
  }

  function pick(prompt: string) {
    setText(prompt);
    const field = input.current;
    if (!field) return;
    field.focus();
    requestAnimationFrame(() => field.setSelectionRange(prompt.length, prompt.length));
  }

  const composer = (
    <div className="relative w-full">
      <div aria-hidden="true" data-active={ready} className="agent-glow pointer-events-none absolute inset-x-8 -bottom-8 h-28" />
      <div className="relative rounded-xl border border-line bg-surface p-2 shadow-overlay transition-colors duration-(--w-motion-micro) focus-within:border-selected-border">
        <div className="relative flex gap-3 px-3 pt-3">
          <Icon name="sparkle" size={20} className="mt-0.5 shrink-0 text-accent-text" />
          <label htmlFor="agent-input" className="sr-only">
            AI Agent에게 보낼 메시지
          </label>
          <textarea
            id="agent-input"
            ref={input}
            rows={2}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault();
                send();
              }
            }}
            className="block max-h-52 min-h-16 w-full resize-none bg-transparent text-body text-ink outline-none [field-sizing:content]"
          />
          {text ? null : (
            <span aria-hidden="true" className="pointer-events-none absolute top-3 left-11 text-body">
              <span className="text-ink">콘티부터 곡, 예배 순서까지</span>
              <span className="text-muted"> 편하게 물어보세요</span>
            </span>
          )}
        </div>
        <div className="mt-2 flex items-center justify-between rounded-lg bg-canvas/60 p-1.5">
          <button
            type="button"
            disabled
            title="준비 중"
            className="inline-flex min-h-control-compact cursor-not-allowed items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-label font-medium text-muted"
          >
            <Icon name="plus" size={16} />
            파일 첨부
          </button>
          <button
            type="button"
            aria-label="보내기"
            disabled={!ready}
            onClick={send}
            className={cx(
              "press grid size-icon-button place-items-center rounded-full transition-[background-color,box-shadow] duration-(--w-motion-micro)",
              ready
                ? "bg-vivid text-on-accent shadow-overlay"
                : "cursor-not-allowed bg-surface text-muted",
            )}
          >
            <Icon name="arrowUp" size={20} />
          </button>
        </div>
      </div>
      <p className="relative mt-3 text-center text-caption text-muted">AI Agent는 준비 중이에요. 지금은 화면만 볼 수 있어요.</p>
    </div>
  );

  if (!started) {
    return (
      <div className="mx-auto flex min-h-[calc(100dvh-var(--spacing-header))] w-full max-w-form flex-col items-center justify-center px-4 py-10">
        <span aria-hidden="true" className="orb mb-7 size-20" />
        <h1 className="mb-9 text-center text-page-title tracking-tight md:text-display">
          <span className="text-muted">{me ? `${me.name}님, 오늘은 ` : "오늘은 "}</span>
          <span className="text-ink">어떤 예배를 준비할까요?</span>
        </h1>
        {composer}
        <section aria-labelledby="starters-title" className="mt-9 w-full">
          <h2 id="starters-title" className="mb-3 text-label text-secondary">
            빠르게 시작하기
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {starters.map((item) => (
              <li key={item.title}>
                <button
                  type="button"
                  onClick={() => pick(item.prompt)}
                  className="press group flex h-full w-full flex-col gap-3 rounded-lg border border-line bg-surface p-4 text-left shadow-soft transition-[border-color,translate] duration-(--w-motion-micro) hover:-translate-y-0.5 hover:border-selected-border"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-full bg-accent-tint text-accent-text">
                      <Icon name={item.icon} size={16} />
                    </span>
                    <span className="text-body-strong text-ink">{item.title}</span>
                  </span>
                  <span className="line-clamp-2 text-label font-normal text-secondary">{item.prompt}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-var(--spacing-header))] w-full max-w-form flex-col px-4">
      <h1 className="sr-only">AI Agent</h1>
      <ol className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto pt-6 pb-8">
        {messages.map((message) =>
          message.from === "me" ? (
            <li key={message.id} className="enter-fade flex justify-end">
              <p className="max-w-[80%] rounded-lg bg-accent-tint px-4 py-2.5 text-body whitespace-pre-wrap text-ink">{message.text}</p>
            </li>
          ) : (
            <li key={message.id} className="enter-fade flex gap-3">
              <span aria-hidden="true" className="orb size-8 shrink-0" />
              <p className="pt-1.5 text-body text-ink">{message.text}</p>
            </li>
          ),
        )}
        <li ref={end} aria-hidden="true" />
      </ol>
      <div className="shrink-0 pt-2 pb-4">{composer}</div>
    </div>
  );
}
