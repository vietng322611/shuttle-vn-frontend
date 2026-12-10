import { ReactNode } from "react";
import { CustomerNav } from "@/components/layout/CustomerNav";
import styles from "@/components/layout/customer.module.css";
import { HotlineLink } from "@/components/ui/HotlineLink";
import { cn } from "@/utils";

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.shell}>
      <a href="#customer-content" className={styles.skipLink}>Đến nội dung chính</a>
      <CustomerNav />
      <main id="customer-content" className={styles.main} tabIndex={-1}>{children}</main>
      <footer className={styles.footer}>
        <div className={cn(styles.container, styles.footerRow)}>
          <span>© 2026 ShuttleVN</span>
          <div className={styles.footerDetails}>
            <span>Giờ Việt Nam (UTC+7)</span>
            <span aria-hidden="true">·</span>
            <HotlineLink variant="footer" className={styles.footerHotline} />
          </div>
        </div>
      </footer>
    </div>
  );
}
