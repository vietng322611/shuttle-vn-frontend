"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import styles from "@/app/(auth)/auth.module.css";
import { AuthField } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/hooks/useAuth";
import { getApiFieldErrors, getErrorMessage, translateApiMessage } from "@/utils";

const registerSchema = z
  .object({
    fullName: z.string().min(2, "Họ tên tối thiểu 2 ký tự"),
    email: z.string().email("Vui lòng nhập đúng định dạng email"),
    phone: z.string().regex(/^(0[3|5|7|8|9])+([0-9]{8})$/, "Số điện thoại không hợp lệ"),
    code: z.string().min(1, "Vui lòng nhập mã xác thực"),
    password: z.string().min(6, "Mật khẩu tối thiểu 6 ký tự"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

const API_FIELD_MAP: Record<string, keyof RegisterFormData> = {
  fullname: "fullName",
  phone: "phone",
  email: "email",
  code: "code",
  verificationcode: "code",
  password: "password",
  confirmpassword: "confirmPassword",
};

export function RegisterForm() {
  const { register: registerUser, isRegistering, sendVerificationCode } = useAuth();
  const [codePending, setCodePending] = useState(false);
  const [codeFeedback, setCodeFeedback] = useState<{ email: string; message: string; isError: boolean }>();
  const [submitError, setSubmitError] = useState("");
  const [registered, setRegistered] = useState(false);

  const { register, handleSubmit, watch, getValues, trigger, setError, formState: { errors } } =
    useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const emailValue = watch("email");
  const feedback = codeFeedback?.email === emailValue ? codeFeedback : undefined;

  async function handleGetCode() {
    if (codePending || !(await trigger("email", { shouldFocus: true }))) return;

    const email = getValues("email");
    setCodePending(true);
    setCodeFeedback(undefined);
    try {
      await sendVerificationCode(email, "VerifyEmail");
      setCodeFeedback({
        email,
        message: "Mã xác thực đã được gửi. Hãy kiểm tra email và nhập mã trong 5 phút.",
        isError: false,
      });
    } catch (error) {
      setCodeFeedback({ email, message: getErrorMessage(error), isError: true });
    } finally {
      setCodePending(false);
    }
  }

  function onSubmit(data: RegisterFormData) {
    setSubmitError("");
    registerUser(data, {
      onSuccess: () => setRegistered(true),
      onError: (error) => {
        const fieldErrors = Object.entries(getApiFieldErrors(error))
          .filter(([key]) => Object.hasOwn(API_FIELD_MAP, key));
        if (fieldErrors.length > 0) {
          fieldErrors.forEach(([key, message], index) => {
            setError(API_FIELD_MAP[key], { type: "server", message }, { shouldFocus: index === 0 });
          });
          return;
        }

        const message = getErrorMessage(error);
        if (message === translateApiMessage("Email is already registered")) {
          setError("email", { type: "server", message: "Email này đã được đăng ký. Vui lòng đăng nhập." }, { shouldFocus: true });
        } else if (message === translateApiMessage("Invalid or expired verification code")) {
          setError("code", { type: "server", message: `${message} Hãy kiểm tra mã hoặc yêu cầu mã mới.` }, { shouldFocus: true });
        } else {
          setSubmitError(message);
        }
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
      <div className={styles.fieldPair}>
        <AuthField
          id="fullName" label="Họ và tên" autoComplete="name" placeholder="Nhập họ và tên"
          required error={errors.fullName?.message} {...register("fullName")}
        />
        <AuthField
          id="phone" label="Số điện thoại" type="tel" autoComplete="tel" placeholder="Nhập số điện thoại"
          required error={errors.phone?.message} {...register("phone")}
        />
      </div>
      <AuthField
        id="email" label="Email" type="email" autoComplete="email" autoCapitalize="none"
        placeholder="Nhập email của bạn" hint="Mã xác thực được gửi đến email này."
        required error={errors.email?.message} {...register("email")}
        action={
          <Button
            type="button"
            variant="outline"
            onClick={handleGetCode}
            loading={codePending}
            disabled={!emailValue || isRegistering || registered}
          >
            {codePending ? "Đang gửi mã…" : "Gửi mã OTP"}
          </Button>
        }
      />
      {feedback && (
        <p className={styles.notice} data-tone={feedback.isError ? "danger" : "success"}
          data-ui-motion="notice" role={feedback.isError ? "alert" : "status"}>
          {feedback.message}
        </p>
      )}
      <AuthField
        id="code" label="Mã OTP" type="text" inputMode="numeric" autoComplete="one-time-code"
        placeholder="Nhập mã OTP trong email" required error={errors.code?.message} {...register("code")}
      />
      <div className={styles.fieldPair}>
        <AuthField
          id="password" label="Mật khẩu" type="password" autoComplete="new-password"
          placeholder="Tạo mật khẩu" hint="Tối thiểu 6 ký tự."
          required error={errors.password?.message} {...register("password")}
        />
        <AuthField
          id="confirmPassword" label="Xác nhận mật khẩu" type="password" autoComplete="new-password"
          placeholder="Nhập lại mật khẩu" required error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>
      <Button type="submit" loading={isRegistering} disabled={registered} className={styles.submit}>
        {isRegistering ? "Đang đăng ký…" : "Đăng ký"}
      </Button>
      <span className="sr-only" role="status">
        {registered ? "Đăng ký thành công. Đang chuyển về trang đăng nhập."
          : isRegistering ? "Đang đăng ký…" : codePending ? "Đang gửi mã OTP…" : ""}
      </span>
    </form>
  );
}
