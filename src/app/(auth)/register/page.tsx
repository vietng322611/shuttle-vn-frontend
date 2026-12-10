import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/AuthPage";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = { title: "Đăng ký" };

export default function RegisterPage() {
  return (
    <AuthPage
      route="register"
      title="Đăng ký tài khoản"
      description="Điền đủ thông tin và xác thực email."
      intro={{
        title: "Tạo tài khoản ShuttleVN.",
        description: "Điền thông tin đăng ký và xác thực email để tạo tài khoản của bạn.",
        detailTitle: "Xác thực ngay trong biểu mẫu",
        detail: "Gửi mã OTP đến email đăng ký, sau đó nhập mã để xác thực.",
      }}
      navigation={{ prompt: "Đã có tài khoản?", href: "/login", label: "Đăng nhập" }}
      note="Nếu chưa thấy mã xác thực, hãy kiểm tra hộp thư đến và thư rác."
    >
      <RegisterForm />
    </AuthPage>
  );
}
