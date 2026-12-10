"use client";

import { useRef, type ChangeEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { useAvatar } from "@/hooks/useAvatar";
import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/utils";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const AVATAR_EXTENSION = /\.(jpe?g|png|webp)$/i;

export function AvatarActions({ className }: { className?: string }) {
  const user = useAuthStore((state) => state.user);
  const fileInput = useRef<HTMLInputElement>(null);
  const { uploadAvatar, deleteAvatar, isUploading, isDeleting } = useAvatar();
  const busy = isUploading || isDeleting;
  const hasAvatar = Boolean(user?.avatarUrl);

  function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || busy) return;

    if (!AVATAR_EXTENSION.test(file.name) || (file.type && !AVATAR_TYPES.has(file.type))) {
      toast.error("Vui lòng chọn ảnh JPG, JPEG, PNG hoặc WebP.");
      return;
    }
    if (file.size === 0 || file.size > MAX_AVATAR_BYTES) {
      toast.error("Ảnh đại diện phải có dung lượng lớn hơn 0 và tối đa 2 MB.");
      return;
    }

    uploadAvatar(file);
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Button
        type="button"
        variant="outline"
        size="sm"
        loading={isUploading}
        disabled={!user || busy}
        onClick={() => fileInput.current?.click()}
      >
        {isUploading ? "Đang tải ảnh…" : hasAvatar ? "Đổi ảnh" : "Chọn ảnh"}
      </Button>
      {hasAvatar && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          loading={isDeleting}
          disabled={busy}
          onClick={deleteAvatar}
        >
          {isDeleting ? "Đang xóa ảnh…" : "Xóa ảnh"}
        </Button>
      )}
      <input
        ref={fileInput}
        type="file"
        accept=".jpg,.jpeg,.png,.webp"
        hidden
        disabled={!user || busy}
        onChange={selectFile}
      />
      <span className="sr-only" role="status">
        {isUploading && "Đang tải ảnh đại diện."}
        {isDeleting && "Đang xóa ảnh đại diện."}
      </span>
    </div>
  );
}
