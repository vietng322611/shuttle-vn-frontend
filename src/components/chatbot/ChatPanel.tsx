"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Minus, X } from "lucide-react";
import { ChatMessageItem } from "@/components/chatbot/ChatMessageItem";
import { ChatQuickPrompts } from "@/components/chatbot/ChatQuickPrompts";
import { Button } from "@/components/ui/Button";
import { HotlineLink } from "@/components/ui/HotlineLink";
import { Input } from "@/components/ui/Input";
import { CHAT_CONFIG } from "@/config/app";
import type { ChatMessage } from "@/types";
import styles from "./chat.module.css";

interface ChatPanelProps {
  id: string;
  open: boolean;
  messages: ChatMessage[];
  isStreaming: boolean;
  toolLabel: string | null;
  onSend: (text: string) => void;
  onRetry: () => void;
  onMinimize: () => void;
  onClose: () => void;
}

const WELCOME_MESSAGE: ChatMessage = {
  id: "chat-welcome",
  role: "assistant",
  content: CHAT_CONFIG.welcomeMessage,
  status: "done",
};

export function ChatPanel({
  id, open, messages, isStreaming, toolLabel, onSend, onRetry, onMinimize, onClose,
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const [composerFocused, setComposerFocused] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const follow = useRef(true);

  const canSubmit = draft.trim() !== "" && !isStreaming;
  const latest = messages.at(-1);
  const status = isStreaming
    ? latest?.content ? "Trợ lý đang trả lời…" : toolLabel ?? "Đang kết nối trợ lý…"
    : latest?.role === "assistant" && latest.status === "done" ? `Trợ lý đã trả lời. ${latest.content}` : "";

  useEffect(() => {
    if (open) title.current?.focus({ preventScroll: true });
    else {
      setDraft("");
      setComposerFocused(false);
    }
  }, [open]);

  useEffect(() => {
    if (open && messages.length && follow.current && list.current) {
      list.current.scrollTop = list.current.scrollHeight;
    }
  }, [open, messages, toolLabel]);

  useEffect(() => {
    const viewport = window.visualViewport;
    const element = panel.current;
    if (!open || !composerFocused || !viewport || !element) return;

    // On mobile browsers where the keyboard overlays the layout viewport.
    function positionAboveKeyboard() {
      if (!viewport || !element) return;
      const inset = viewport.scale === 1
        ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
        : 0;
      element.style.setProperty("--chat-keyboard-inset", `${inset}px`);
    }

    positionAboveKeyboard();
    viewport.addEventListener("resize", positionAboveKeyboard);
    viewport.addEventListener("scroll", positionAboveKeyboard);
    return () => {
      viewport.removeEventListener("resize", positionAboveKeyboard);
      viewport.removeEventListener("scroll", positionAboveKeyboard);
      element.style.removeProperty("--chat-keyboard-inset");
    };
  }, [open, composerFocused]);

  function send(text: string) {
    follow.current = true;
    onSend(text);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    send(draft);
    setDraft("");
  }

  return (
    <section
      ref={panel}
      id={id}
      role="dialog"
      aria-labelledby={`${id}-title`}
      data-open={open ? "" : undefined}
      className={styles.panel}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.nativeEvent.isComposing) return;
        event.preventDefault();
        event.stopPropagation();
        onMinimize();
      }}
    >
      <header className={styles.header}>
        <h2 ref={title} id={`${id}-title`} tabIndex={-1}>Trợ lý ShuttleVN</h2>
        <div className={styles.panelActions}>
          <button type="button" aria-label="Thu nhỏ trợ lý AI" onClick={onMinimize}>
            <Minus size={20} aria-hidden="true" />
          </button>
          <button type="button" aria-label="Đóng và xóa cuộc trò chuyện" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        ref={list}
        role="region"
        aria-label="Cuộc trò chuyện"
        tabIndex={0}
        className={styles.thread}
        onScroll={(event) => {
          const { scrollTop, clientHeight, scrollHeight } = event.currentTarget;
          follow.current = scrollHeight - clientHeight - scrollTop < 48;
        }}
      >
        <p className={styles.notice}>{CHAT_CONFIG.noticeText}</p>
        <ChatMessageItem message={WELCOME_MESSAGE} />
        <ChatQuickPrompts disabled={isStreaming} onSelect={send} />
        <div className={styles.disclaimer}>
          <p>{CHAT_CONFIG.priceDisclaimer}</p>
          <HotlineLink />
        </div>
        {messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            message={message}
            toolLabel={toolLabel}
            onRetry={message === latest && !isStreaming ? onRetry : undefined}
          />
        ))}
      </div>

      <p role="status" className="sr-only">{status}</p>

      <form onSubmit={submit} className={styles.composer}>
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onFocus={() => setComposerFocused(true)}
          onBlur={() => setComposerFocused(false)}
          maxLength={CHAT_CONFIG.maxMessageLength}
          placeholder="Nhập câu hỏi…"
          aria-label="Câu hỏi cho trợ lý AI"
          autoComplete="off"
          enterKeyHint="send"
          className={styles.composerInput}
        />
        <Button type="submit" disabled={!canSubmit}>Gửi</Button>
      </form>
    </section>
  );
}
