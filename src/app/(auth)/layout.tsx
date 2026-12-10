import Link from "next/link";
import type { ReactNode } from "react";
import { BrandMark } from "@/components/ui/BrandMark";
import styles from "./auth.module.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/courts" className={styles.brand}>
            <BrandMark />
            ShuttleVN
          </Link>
          <p className={styles.headerDescription}>Đặt sân cầu lông trực tuyến</p>
        </div>
      </header>
      {children}
    </div>
  );
}
