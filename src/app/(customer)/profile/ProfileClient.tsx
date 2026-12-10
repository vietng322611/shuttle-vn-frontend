"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { ProfileBookingStats, ProfileSidebar } from "@/components/profile/ProfileSidebar";
import { ProfileTabs } from "@/components/profile/ProfileTabs";
import { useAuthStore } from "@/stores/auth.store";
import styles from "@/components/profile/profile.module.css";

function ProfileSettings() {
  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <h1>Hồ sơ cá nhân</h1>
        <p>Quản lý thông tin liên hệ và bảo mật tài khoản.</p>
      </header>

      <div className={styles.grid}>
        <ProfileSidebar />
        <div className={styles.settings}>
          <ProfileTabs
            ariaLabel="Cài đặt tài khoản"
            tabListClassName="mb-3"
            panelClassName={styles.panel}
          />
        </div>
        <ProfileBookingStats />
      </div>
    </div>
  );
}

export default function ProfileClient() {
  const accountId = useAuthStore((state) => state.user?.accountId);

  return (
    <RoleGuard allowedRoles={["Customer"]}>
      <ProfileSettings key={accountId} />
    </RoleGuard>
  );
}
