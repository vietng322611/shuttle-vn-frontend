"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CHAT_CONFIG } from "@/config/app";
import type { ChatMessage } from "@/types";
import styles from "./chat.module.css";

function ChatRetryButton({ initialSeconds, onRetry }: { initialSeconds: number; onRetry: () => void }) {
  const [cooldown, setCooldown] = useState(initialSeconds);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  return (
    <Button type="button" variant="outline" className="active:scale-[0.97]" disabled={cooldown > 0} onClick={onRetry}>
      {cooldown > 0 ? `Thử lại sau ${cooldown} giây` : "Thử lại"}
    </Button>
  );
}

export function ChatMessageItem({
  message, toolLabel, onRetry,
}: {
  message: ChatMessage;
  toolLabel?: string | null;
  onRetry?: () => void;
}) {
  if (message.status === "error") {
    const kind = message.errorKind ?? "unavailable";
    const seconds = message.retryAfterSeconds ?? 0;

    return (
      <div className={styles.error}>
        <p role={onRetry ? "alert" : undefined}>
          {CHAT_CONFIG.errorMessages[kind].replace("{seconds}", String(seconds))}
        </p>
        {kind !== "validation" && onRetry && <ChatRetryButton initialSeconds={seconds} onRetry={onRetry} />}
      </div>
    );
  }

  const isUser = message.role === "user";
  const isStreaming = message.status === "streaming";
  const isWaiting = isStreaming && !message.content;

  return (
    <div className={styles.message} data-role={message.role} data-streaming={isStreaming ? "" : undefined}>
      <span className="sr-only">{isUser ? "Bạn: " : "Trợ lý: "}</span>
      {isWaiting ? <span className={styles.waiting}>{toolLabel ?? "Đang kết nối trợ lý…"}</span> : message.content}
    </div>
  );
}
