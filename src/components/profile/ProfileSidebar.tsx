"use client";

import { AvatarActions } from "@/components/profile/AvatarActions";
import { Avatar } from "@/components/ui/Avatar";
import { USER_ROLE_LABEL } from "@/config/app";
import { useMyBookings } from "@/hooks/useBooking";
import { useAuthStore } from "@/stores/auth.store";
import { formatCurrency } from "@/utils";
import styles from "./profile.module.css";

export function ProfileSidebar() {
  const user = useAuthStore((state) => state.user);

  const fullName = user?.fullName?.trim() || "Người dùng";
  const role = user ? USER_ROLE_LABEL[user.role] : "Khách hàng";

  return (
    <aside aria-label="Tóm tắt tài khoản" className={`${styles.panel} ${styles.summary}`}>
      <div className={styles.identity}>
        <Avatar name={fullName} avatarUrl={user?.avatarUrl} size={48} className={styles.avatar} />
        <div className="min-w-0">
          <p className={styles.accountName}>{fullName}</p>
          <p className={styles.hint}>{role}</p>
        </div>
      </div>
      <AvatarActions className={styles.avatarActions} />
    </aside>
  );
}

export function ProfileBookingStats() {
  const { data, isError } = useMyBookings();
  const bookings = data?.items ?? [];
  const completed = bookings.filter((booking) => booking.status === "Completed");
  const cancelled = bookings.filter((booking) => booking.status === "Cancelled");
  const completedCost = completed.reduce((sum, booking) => sum + booking.totalCost, 0);

  return (
    <section aria-labelledby="profile-stats-title" className={`${styles.panel} ${styles.stats}`}>
      <h2 id="profile-stats-title">Thống kê đặt sân</h2>
      {isError ? (
        <p role="status" className={styles.hint} data-ui-motion="notice">Chưa tải được thống kê đặt sân.</p>
      ) : !data ? (
        <p role="status" className={styles.hint}>Đang tải thống kê đặt sân…</p>
      ) : (
        <>
          <dl className={styles.statsList}>
            <div><dt>Tổng lượt đặt</dt><dd>{bookings.length}</dd></div>
            <div><dt>Hoàn thành</dt><dd>{completed.length}</dd></div>
            <div><dt>Đã hủy</dt><dd>{cancelled.length}</dd></div>
            <div><dt>Chi phí đơn hoàn thành</dt><dd>{formatCurrency(completedCost)}</dd></div>
          </dl>
          {data.totalCount > bookings.length && <p className={styles.hint}>Tính theo các đơn đã tải.</p>}
        </>
      )}
    </section>
  );
}
