"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import styles from "@/app/(auth)/auth.module.css";
import { AuthField } from "@/components/auth/AuthField";
import { ResendSetupLinkButton } from "@/components/auth/ResendSetupLinkButton";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { getApiFieldErrors, getErrorMessage, hasApiFieldError } from "@/utils";

const setPasswordSchema = z
  .object({
    password: z.string()
      .min(8, "Mật khẩu tối thiểu 8 ký tự")
      .max(128, "Mật khẩu tối đa 128 ký tự"),
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

type SetPasswordFormData = z.infer<typeof setPasswordSchema>;

interface SetPasswordFormProps {
  email: string;
  token: string;
}

export function SetPasswordForm({ email, token }: SetPasswordFormProps) {
  const { setPassword, isSettingPassword } = useAuth();
  const [linkRejected, setLinkRejected] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const invalidNotice = useRef<HTMLDivElement>(null);
  const isLinkInvalid = !email || !token || linkRejected;

  const { register, handleSubmit, setError, formState: { errors } } =
    useForm<SetPasswordFormData>({ resolver: zodResolver(setPasswordSchema) });

  useEffect(() => {
    if (!token) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("token");
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }, [token]);

  useEffect(() => {
    if (linkRejected) invalidNotice.current?.focus();
  }, [linkRejected]);

  function onSubmit(data: SetPasswordFormData) {
    setSubmitError("");
    setPassword({ email, token, ...data }, {
      onError: (error) => {
        if (hasApiFieldError(error, "Token")) {
          setLinkRejected(true);
          return;
        }
        const fieldErrors = getApiFieldErrors(error);
        const knownErrors = [
          ["password", fieldErrors.password],
          ["confirmPassword", fieldErrors.confirmpassword],
        ] as const;
        const fields = knownErrors.filter(([, message]) => message);
        fields.forEach(([field, message], index) => {
          setError(field, { type: "server", message }, { shouldFocus: index === 0 });
        });
        if (fields.length === 0) setSubmitError(getErrorMessage(error));
      },
    });
  }

  return (
    <>
      {isLinkInvalid ? (
        <div className={styles.form}>
          <div
            ref={invalidNotice}
            tabIndex={-1}
            className={styles.notice}
            data-tone="danger"
            data-ui-motion="notice"
          >
            <strong>Liên kết không hợp lệ hoặc đã hết hạn</strong>
            <p>
              {email
                ? "Liên kết chỉ dùng được một lần trong vòng 24 giờ. Hãy yêu cầu liên kết mới."
                : "Hãy mở liên kết kích hoạt mới nhất trong email. Nếu cần gửi lại, hãy đăng nhập để yêu cầu liên kết mới."}
            </p>
          </div>
          {email && <ResendSetupLinkButton email={email} />}
        </div>
      ) : (
        <form noValidate onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <div className={styles.notice} data-ui-motion="notice">
            <strong>Email kích hoạt</strong>
            <p>{email}</p>
          </div>
          <input type="hidden" name="username" autoComplete="username" value={email} />
          {submitError && (
            <p className={styles.notice} data-tone="danger" data-ui-motion="notice" role="alert">
              {submitError}
            </p>
          )}
          <AuthField
            id="password" label="Mật khẩu mới" type="password" autoComplete="new-password"
            placeholder="Nhập mật khẩu mới" hint="Từ 8 đến 128 ký tự."
            required error={errors.password?.message} {...register("password")}
          />
          <AuthField
            id="confirmPassword" label="Xác nhận mật khẩu" type="password" autoComplete="new-password"
            placeholder="Nhập lại mật khẩu mới" required error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />
          <Button type="submit" loading={isSettingPassword} className={styles.submit}>
            {isSettingPassword ? "Đang kích hoạt…" : "Kích hoạt tài khoản"}
          </Button>
          <span className="sr-only" role="status">{isSettingPassword && "Đang kích hoạt…"}</span>
        </form>
      )}
      <Link href="/login" className={`${styles.navigationLink} ${styles.backLink}`}>
        Về đăng nhập
      </Link>
    </>
  );
}
