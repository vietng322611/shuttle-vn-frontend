"use client";

import { useState } from "react";
import { isAxiosError } from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import styles from "@/app/(auth)/auth.module.css";
import { AuthField } from "@/components/auth/AuthField";
import { ResendSetupLinkButton } from "@/components/auth/ResendSetupLinkButton";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { getApiFieldErrors, getErrorMessage } from "@/utils";

const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ"),
  password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
  const { login, isLoggingIn } = useAuth();
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");

  const { register, handleSubmit, setError, formState: { errors } } =
    useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  function onSubmit(data: LoginFormData) {
    setPendingEmail(null);
    setSubmitError("");

    login(data, {
      onError: (error) => {
        if (isAxiosError(error) && error.response?.status === 403) {
          setPendingEmail(data.email.trim());
          return;
        }
        const fieldErrors = getApiFieldErrors(error);
        const fields = (["email", "password"] as const).filter((field) => fieldErrors[field]);
        fields.forEach((field, index) => {
          setError(field, { type: "server", message: fieldErrors[field] }, { shouldFocus: index === 0 });
        });
        if (fields.length === 0) setSubmitError(getErrorMessage(error));
      },
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className={styles.form}>
      {submitError && (
        <p className={styles.notice} data-tone="danger" data-ui-motion="notice" role="alert">
          {submitError}
        </p>
      )}
      {pendingEmail && (
        <div className={styles.notice} data-tone="warning" data-ui-motion="notice">
          <div role="alert">
            <strong>Tài khoản chưa được kích hoạt</strong>
            <p>Hãy đặt mật khẩu bằng liên kết trong email của bạn. Liên kết có hiệu lực 24 giờ.</p>
          </div>
          <ResendSetupLinkButton email={pendingEmail} />
        </div>
      )}
      <AuthField
        id="email"
        label="Email"
        type="email"
        autoComplete="username"
        autoCapitalize="none"
        placeholder="Nhập email của bạn"
        required
        error={errors.email?.message}
        {...register("email")}
      />
      <AuthField
        id="password"
        label="Mật khẩu"
        type="password"
        autoComplete="current-password"
        placeholder="Nhập mật khẩu"
        required
        error={errors.password?.message}
        {...register("password")}
      />
      <Button type="submit" loading={isLoggingIn} className={styles.submit}>
        {isLoggingIn ? "Đang đăng nhập…" : "Đăng nhập"}
      </Button>
      <span className="sr-only" role="status">{isLoggingIn && "Đang đăng nhập…"}</span>
    </form>
  );
}
