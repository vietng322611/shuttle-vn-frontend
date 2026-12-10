"use client";

import { useEffect, useState } from "react";
import styles from "@/app/(auth)/auth.module.css";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { getErrorMessage, getRetryAfterSeconds } from "@/utils";

const DEFAULT_COOLDOWN_SECONDS = 60;

function formatWait(seconds: number): string {
  return seconds >= 60 ? `${Math.ceil(seconds / 60)} phút` : `${seconds} giây`;
}

interface ResendSetupLinkButtonProps {
  email: string;
}

export function ResendSetupLinkButton({ email }: ResendSetupLinkButtonProps) {
  const { resendSetupLink, isResendingSetupLink } = useAuth();
  const [cooldown, setCooldown] = useState(0);
  const [feedback, setFeedback] = useState<{ message: string; isError: boolean }>();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  function handleResend() {
    setFeedback(undefined);
    resendSetupLink({ email }, {
      onSuccess: () => {
        setFeedback({
          message: "Nếu tài khoản đang chờ kích hoạt, bạn sẽ nhận được liên kết mới. Hãy kiểm tra hộp thư đến và thư rác.",
          isError: false,
        });
        setCooldown(DEFAULT_COOLDOWN_SECONDS);
      },
      onError: (error) => {
        const retryAfter = getRetryAfterSeconds(error);
        if (retryAfter) {
          setCooldown(retryAfter);
          setFeedback({
            message: `Bạn thao tác quá nhanh. Vui lòng thử lại sau ${formatWait(retryAfter)}.`,
            isError: true,
          });
          return;
        }
        setFeedback({ message: getErrorMessage(error), isError: true });
      },
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        loading={isResendingSetupLink}
        disabled={cooldown > 0}
        onClick={handleResend}
      >
        {isResendingSetupLink ? "Đang gửi liên kết…"
          : cooldown > 0 ? `Gửi lại sau ${formatWait(cooldown)}` : "Gửi lại liên kết mới"}
      </Button>
      <span className="sr-only" role="status">
        {isResendingSetupLink && "Đang gửi liên kết kích hoạt…"}
      </span>
      {feedback && (
        <p className={styles.notice} data-tone={feedback.isError ? "danger" : "success"}
          data-ui-motion="notice" role={feedback.isError ? "alert" : "status"}>
          {feedback.message}
        </p>
      )}
    </>
  );
}
