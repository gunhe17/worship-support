"use client";

import { useEffect, useRef, useState } from "react";

import { useShell } from "@/features/shell/ShellContext";
import { cx } from "@/lib/cx";
import Icon from "@/ui/Icon";
import IconButton from "@/ui/IconButton";

type Message = { id: number; from: "me" | "agent"; text: string };

const suggestions = ["이번 주 콘티 짜기", "곡 키와 BPM 알아보기", "예배 순서 정리하기"];
const reply = "아직 답할 수 없어요. AI Agent는 준비 중이에요.";

export default function Agent() {
  const { me } = useShell();
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLLIElement>(null);
  const started = messages.length > 0;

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

  function pick(value: string) {
    setText(value);
    input.current?.focus();
  }

  const composer = (
    <div className="w-full">
      <div className="rounded-lg border border-line bg-surface p-3 shadow-soft transition-colors duration-(--w-motion-micro) focus-within:border-selected-border">
        <label htmlFor="agent-input" className="sr-only">
          AI Agent에게 보낼 메시지
        </label>
        <textarea
          id="agent-input"
          ref={input}
          rows={1}
          value={text}
          placeholder="무엇이든 물어보세요"
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              send();
            }
          }}
          className="block max-h-52 min-h-12 w-full resize-none bg-transparent px-2 py-1.5 text-body text-ink outline-none [field-sizing:content] placeholder:text-muted"
        />
        <div className="mt-2 flex items-center justify-between">
          <IconButton icon="plus" label="파일 첨부 (준비 중)" disabled />
          <button
            type="button"
            aria-label="보내기"
            disabled={!text.trim()}
            onClick={send}
            className={cx(
              "press grid size-icon-button place-items-center rounded-full transition-colors duration-(--w-motion-micro)",
              text.trim() ? "bg-accent text-on-accent hover:bg-accent-hover" : "cursor-not-allowed bg-canvas text-muted",
            )}
          >
            <Icon name="arrowUp" size={20} />
          </button>
        </div>
      </div>
      <p className="mt-2 text-center text-caption text-muted">AI Agent는 준비 중이에요. 지금은 화면만 볼 수 있어요.</p>
    </div>
  );

  if (!started) {
    return (
      <div className="mx-auto flex min-h-[calc(100dvh-var(--spacing-header))] w-full max-w-form flex-col items-center justify-center px-4 pb-16">
        <span aria-hidden="true" className="mb-5 grid size-14 place-items-center rounded-full bg-vivid text-on-accent shadow-soft">
          <Icon name="sparkle" size={26} />
        </span>
        <h1 className="mb-8 text-center text-page-title tracking-tight text-ink">
          {me ? `${me.name}님, 무엇을 도와드릴까요?` : "무엇을 도와드릴까요?"}
        </h1>
        {composer}
        <ul className="mt-5 flex flex-wrap justify-center gap-2">
          {suggestions.map((item) => (
            <li key={item}>
              <button
                type="button"
                onClick={() => pick(item)}
                className="press min-h-control-compact rounded-full border border-line bg-surface px-4 text-label font-medium text-secondary transition-colors duration-(--w-motion-micro) hover:border-line-strong hover:text-ink"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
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
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-vivid text-on-accent">
                <Icon name="sparkle" size={16} />
              </span>
              <p className="pt-1 text-body text-ink">{message.text}</p>
            </li>
          ),
        )}
        <li ref={end} aria-hidden="true" />
      </ol>
      <div className="shrink-0 pt-2 pb-4">{composer}</div>
    </div>
  );
}
