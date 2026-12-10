"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AuthField } from "@/components/auth/AuthField";
import { Button } from "@/components/ui/Button";
import { QUERY_KEYS } from "@/config/app";
import { useAuthStore } from "@/stores/auth.store";
import { authService } from "@/services";
import { getErrorMessage } from "@/utils";
import styles from "./profile.module.css";

const schema = z.object({
  fullName: z.string().min(2, "Họ tên không được để trống"),
  phone: z.string().regex(/^0\d{9}$/, "Số điện thoại không hợp lệ"),
});

type FormData = z.infer<typeof schema>;

export function ProfileInfoForm() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [isEditing, setIsEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const submitting = useRef(false);
  const defaultValues = { fullName: user?.fullName ?? "", phone: user?.phone ?? "" };

  const { register, handleSubmit, reset, setFocus, formState: { errors } } =
    useForm<FormData>({ resolver: zodResolver(schema), defaultValues });

  const update = useMutation({
    mutationFn: (data: FormData) => authService.updateProfile(data),
    onSuccess: (authUser) => {
      const current = useAuthStore.getState().user;
      if (current?.accountId !== authUser.accountId) return;
      const updated = { ...authUser, avatarUrl: current.avatarUrl };
      setUser(updated);
      queryClient.setQueryData(QUERY_KEYS.authProfile, updated);
      setSaved(true);
      moveFocus.current = true;
      setIsEditing(false);
    },
    onSettled: () => { submitting.current = false; },
  });

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    if (isEditing) setFocus("fullName");
    else editButton.current?.focus();
  }, [isEditing, setFocus]);

  function enterEditMode() {
    reset(defaultValues);
    update.reset();
    setSaved(false);
    moveFocus.current = true;
    setIsEditing(true);
  }

  function cancelEdit() {
    reset(defaultValues);
    update.reset();
    moveFocus.current = true;
    setIsEditing(false);
  }

  function submit(data: FormData) {
    if (submitting.current) return;
    submitting.current = true;
    update.mutate(data);
  }

  const email = (
    <div className={styles.wide}>
      <dt>Email</dt>
      <dd className={styles.value}>{user?.email || "Chưa có thông tin"}</dd>
    </div>
  );

  return (
    <>
      <h2>Thông tin cá nhân</h2>
      {!isEditing ? (
        <>
          <dl className={styles.fields}>
            <div><dt>Họ và tên</dt><dd className={styles.value}>{defaultValues.fullName || "Chưa có thông tin"}</dd></div>
            <div><dt>Số điện thoại</dt><dd className={styles.value}>{defaultValues.phone || "Chưa có thông tin"}</dd></div>
            {email}
          </dl>
          <div className={styles.actions}>
            <button ref={editButton} type="button" className={styles.editButton} onClick={enterEditMode}>
              Chỉnh sửa
            </button>
          </div>
        </>
      ) : (
        <form noValidate onSubmit={handleSubmit(submit)}>
          <fieldset disabled={update.isPending} className={styles.fields}>
            <AuthField id="profile-name" label="Họ và tên" autoComplete="name" required
              error={errors.fullName?.message} {...register("fullName")} />
            <AuthField id="profile-phone" label="Số điện thoại" type="tel" autoComplete="tel" required
              hint="Nhập 10 chữ số, bắt đầu bằng 0."
              error={errors.phone?.message} {...register("phone")} />
            <dl className={styles.wide}>{email}</dl>
          </fieldset>
          {update.isError && <p className={styles.error} role="alert" data-ui-motion="notice">{getErrorMessage(update.error)}</p>}
          <div className={styles.actions}>
            <Button type="submit" loading={update.isPending}>{update.isPending ? "Đang lưu…" : "Lưu thay đổi"}</Button>
            <Button type="button" variant="outline" disabled={update.isPending} onClick={cancelEdit}>Hủy</Button>
          </div>
        </form>
      )}
      <div role="status">
        {update.isPending && <span className="sr-only">Đang lưu thông tin.</span>}
        {saved && <p className={styles.success} data-ui-motion="notice">Thông tin đã được cập nhật.</p>}
      </div>
    </>
  );
}
