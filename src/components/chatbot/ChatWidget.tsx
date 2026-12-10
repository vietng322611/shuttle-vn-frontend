"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MessageCircle } from "lucide-react";
import { ChatPanel } from "@/components/chatbot/ChatPanel";
import { useChat } from "@/hooks/useChat";
import { useAuthStore } from "@/stores/auth.store";
import type { ChatMessage } from "@/types";
import styles from "./chat.module.css";

const PANEL_ID = "shuttlevn-assistant";

interface ChatThread {
  messages: ChatMessage[];
  isStreaming: boolean;
  toolLabel: string | null;
}

export function ChatWidget({ onOpen }: { onOpen: () => void }) {
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);

  if (isLoading || (user && user.role !== "Customer")) return null;

  // Remount together with the composer when the authenticated identity changes.
  return <ChatSession key={user?.accountId ?? "guest"} onOpen={onOpen} />;
}

function ChatSession({ onOpen }: { onOpen: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [panelVersion, setPanelVersion] = useState(0);
  const [closingThread, setClosingThread] = useState<ChatThread | null>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const { messages, isStreaming, toolLabel, send, retry, reset } = useChat();
  const thread = closingThread ?? { messages, isStreaming, toolLabel };

  useEffect(() => {
    if (!closingThread) return;

    const panel = document.getElementById(PANEL_ID);
    const animations = panel?.getAnimations?.() ?? [];
    let cancelled = false;

    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
      if (!cancelled) {
        setClosingThread((current) => current === closingThread ? null : current);
      }
    });
    return () => { cancelled = true; };
  }, [closingThread]);

  useEffect(() => {
    if (!isOpen) return;
    let frame = 0;

    function checkTabFocus(event: KeyboardEvent) {
      if (event.key !== "Tab" || event.defaultPrevented) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const panel = document.getElementById(PANEL_ID);
        const target = document.activeElement;
        if (!panel || !target || panel.contains(target) || target === document.body) return;

        const bounds = panel.getBoundingClientRect();
        const focus = target.getBoundingClientRect();
        const covered = focus.width > 0 && focus.height > 0 && focus.left >= bounds.left &&
          focus.right <= bounds.right && focus.top >= bounds.top && focus.bottom <= bounds.bottom;
        if (covered && panel.contains(document.elementFromPoint(
          focus.left + focus.width / 2, focus.top + focus.height / 2,
        ))) setIsOpen(false);
      });
    }

    document.addEventListener("keydown", checkTabFocus);
    return () => {
      document.removeEventListener("keydown", checkTabFocus);
      cancelAnimationFrame(frame);
    };
  }, [isOpen]);

  function minimize() {
    setIsOpen(false);
    launcher.current?.focus({ preventScroll: true });
  }

  function close() {
    // Reset the live session immediately while the outgoing panel finishes fading.
    setClosingThread({ messages, isStreaming, toolLabel });
    reset();
    setHasOpened(false);
    minimize();
  }

  function toggle() {
    if (isOpen) {
      minimize();
      return;
    }

    onOpen();
    if (!hasOpened) setPanelVersion((version) => version + 1);
    setClosingThread(null);
    setHasOpened(true);
    setIsOpen(true);
  }

  return (
    <>
      <button
        ref={launcher}
        type="button"
        onClick={toggle}
        aria-label={isOpen ? "Thu gọn trợ lý AI" : "Mở trợ lý AI"}
        aria-expanded={isOpen}
        aria-controls={hasOpened ? PANEL_ID : undefined}
        aria-haspopup="dialog"
        className={styles.launcher}
      >
        <MessageCircle size={20} aria-hidden="true" className={styles.launcherIcon} />
        <span>Trợ lý AI</span>
      </button>
      {(hasOpened || closingThread) && createPortal(
        <ChatPanel
          key={panelVersion}
          id={PANEL_ID}
          open={isOpen}
          messages={thread.messages}
          isStreaming={thread.isStreaming}
          toolLabel={thread.toolLabel}
          onSend={send}
          onRetry={retry}
          onMinimize={minimize}
          onClose={close}
        />,
        document.body,
      )}
    </>
  );
}
