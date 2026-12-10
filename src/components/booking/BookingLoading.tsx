import styles from "./reservation.module.css";

export function BookingLoading({ title }: { title: string }) {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.routeStatus} role="status">
        Đang tải thông tin đặt sân…
        <span aria-hidden="true" className="ms-2 inline-block h-2 w-12 animate-pulse rounded bg-surface-card align-middle" />
      </p>
    </div>
  );
}
