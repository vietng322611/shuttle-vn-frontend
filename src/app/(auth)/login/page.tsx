import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <AuthPage
      route="login"
      title="Đăng nhập"
      description="Chào mừng bạn trở lại ShuttleVN."
      intro={{
        title: "Lịch chơi cầu lông của bạn.",
        description: "Đăng nhập để đặt sân và theo dõi lịch chơi trên ShuttleVN.",
        detailTitle: "Truy cập bằng tài khoản đã kích hoạt",
        detail: "Tài khoản chưa kích hoạt cần thiết lập mật khẩu qua liên kết trong email.",
      }}
      navigation={{ prompt: "Chưa có tài khoản?", href: "/register", label: "Đăng ký" }}
      note="Dùng email đã đăng ký với ShuttleVN. Nếu tài khoản chưa kích hoạt, hãy mở liên kết trong email."
    >
      <LoginForm />
    </AuthPage>
  );
}
