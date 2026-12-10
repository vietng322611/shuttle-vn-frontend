import Link from "next/link";
import styles from "@/components/layout/customer.module.css";
import { cn } from "@/utils";

export function LoginButton() {
  return (
    <Link
      href="/login"
      className={cn(styles.control, styles.login)}
    >
      Đăng nhập
    </Link>
  );
}
