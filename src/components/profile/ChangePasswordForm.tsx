"use client";

import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { AuthField } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { authService } from "@/services";
import { getErrorMessage } from "@/utils";
import styles from "./profile.module.css";

const schema = z
  .object({
    oldPassword: z.string().min(1, "Nhập mật khẩu hiện tại"),
    newPassword: z.string().min(8, "Mật khẩu mới phải có ít nhất 8 ký tự"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

type FormData = z.infer<typeof schema>;

const STRENGTH_LABELS = ["Quá yếu", "Quá yếu", "Yếu", "Trung bình", "Mạnh"];
const EMPTY_PASSWORDS = { oldPassword: "", newPassword: "", confirmPassword: "" };

function calcStrength(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

export function ChangePasswordForm() {
  const submitting = useRef(false);
  const [revision, setRevision] = useState(0);
  const { register, handleSubmit, watch, reset, formState: { errors } } =
    useForm<FormData>({ resolver: zodResolver(schema), defaultValues: EMPTY_PASSWORDS });

  const newPassword = watch("newPassword");
  const strength = calcStrength(newPassword);

  const change = useMutation({
    mutationFn: (data: FormData) => authService.changePassword({
      currentPassword: data.oldPassword,
      newPassword: data.newPassword,
      confirmNewPassword: data.confirmPassword,
    }),
    onSuccess: () => {
      reset();
      setRevision((current) => current + 1);
    },
    onSettled: () => { submitting.current = false; },
  });

  function submit(data: FormData) {
    if (submitting.current) return;
    submitting.current = true;
    change.mutate(data);
  }

  return (
    <>
      <h2>Đổi mật khẩu</h2>
      <form noValidate onSubmit={handleSubmit(submit)}>
        <fieldset key={revision} disabled={change.isPending} className={styles.fields}>
          <div className={styles.wide}>
            <AuthField id="profile-current-password" label="Mật khẩu hiện tại" type="password"
              autoComplete="current-password" required error={errors.oldPassword?.message}
              {...register("oldPassword")} />
          </div>
          <div>
            <AuthField id="profile-new-password" label="Mật khẩu mới" type="password"
              autoComplete="new-password" required hint="Dùng ít nhất 8 ký tự."
              error={errors.newPassword?.message} {...register("newPassword")} />
            {newPassword && (
              <div className={styles.strength} data-strength={strength}>
                <div aria-hidden="true" className={styles.strengthTrack}>
                  {[1, 2, 3, 4].map((step) => <span key={step} data-filled={step <= strength} />)}
                </div>
                <p className={styles.hint}>Độ mạnh: {STRENGTH_LABELS[strength]}</p>
              </div>
            )}
          </div>
          <AuthField id="profile-confirm-password" label="Xác nhận mật khẩu mới" type="password"
            autoComplete="new-password" required error={errors.confirmPassword?.message}
            {...register("confirmPassword")} />
        </fieldset>
        {change.isError && <p className={styles.error} role="alert" data-ui-motion="notice">{getErrorMessage(change.error)}</p>}
        <div className={styles.actions}>
          <Button type="submit" loading={change.isPending}>
            {change.isPending ? "Đang cập nhật…" : "Cập nhật mật khẩu"}
          </Button>
        </div>
        <div role="status">
          {change.isPending && <span className="sr-only">Đang cập nhật mật khẩu.</span>}
          {change.isSuccess && <p className={styles.success} data-ui-motion="notice">Mật khẩu đã được cập nhật.</p>}
        </div>
      </form>
    </>
  );
}
