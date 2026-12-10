"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { QUERY_KEYS } from "@/config/app";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { getErrorMessage } from "@/utils/api-error";

export function useAvatar() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ file }: { accountId: string; file: File | null }) =>
      file ? authService.uploadAvatar(file) : authService.deleteAvatar(),
    onSuccess: ({ avatarUrl }, { accountId, file }) => {
      const { user, setUser } = useAuthStore.getState();
      if (user?.accountId !== accountId) return;

      const updated = { ...user, avatarUrl };
      setUser(updated);
      queryClient.setQueryData(QUERY_KEYS.authProfile, updated);
      toast.success(file ? "Đã cập nhật ảnh đại diện." : "Đã xóa ảnh đại diện.");
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  function changeAvatar(file: File | null) {
    const user = useAuthStore.getState().user;
    if (!user || mutation.isPending) return;
    mutation.mutate({ accountId: user.accountId, file });
  }

  return {
    uploadAvatar: (file: File) => changeAvatar(file),
    deleteAvatar: () => changeAvatar(null),
    isUploading: mutation.isPending && Boolean(mutation.variables?.file),
    isDeleting: mutation.isPending && mutation.variables?.file === null,
  };
}
