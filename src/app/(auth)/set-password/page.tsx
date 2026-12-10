import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";
import { SetPasswordForm } from "@/components/auth/SetPasswordForm";

export const metadata: Metadata = {
  title: "Thiết lập mật khẩu",
  referrer: "no-referrer",
};

type SearchParamValue = string | string[] | undefined;

interface SetPasswordPageProps {
  searchParams: Promise<{ email?: SearchParamValue; token?: SearchParamValue }>;
}

function firstValue(value: SearchParamValue): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export default async function SetPasswordPage({ searchParams }: SetPasswordPageProps) {
  const { email, token } = await searchParams;

  return (
    <AuthPage
      route="set-password"
      title="Thiết lập mật khẩu"
      description="Tạo mật khẩu để kích hoạt tài khoản ShuttleVN."
      intro={{
        title: "Thiết lập mật khẩu. Kích hoạt tài khoản.",
        description: "Hoàn tất bước kích hoạt từ liên kết trong email của bạn.",
        detailTitle: "Bắt đầu với mật khẩu riêng của bạn",
        detail: "Tạo mật khẩu mới và nhập lại để xác nhận. Sau khi kích hoạt, bạn có thể đăng nhập vào ShuttleVN.",
      }}
      note="Mở trang này từ liên kết kích hoạt trong email của bạn."
    >
      <SetPasswordForm email={firstValue(email)} token={firstValue(token)} />
    </AuthPage>
  );
}
