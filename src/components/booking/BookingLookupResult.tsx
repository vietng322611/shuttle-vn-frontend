import type { PublicBookingLookup } from "@/types";
import { cn, formatCurrency } from "@/utils";
import { BookingField, BookingPaymentBadge, BookingStatusBadge, BookingTime, formatBookingDate } from "./CustomerBookingFacts";
import styles from "./customer-booking.module.css";

export function BookingLookupResult({ booking }: { booking: PublicBookingLookup | null }) {
  if (!booking) {
    return (
      <section role="status" className={cn(styles.surface, "mt-4 p-4 sm:p-5")} data-ui-motion="notice">
        <h2 className="text-base font-semibold">Không tìm thấy đơn đặt sân</h2>
        <p className="mt-1 text-sm text-ink-secondary">Kiểm tra lại mã đặt sân và số điện thoại hoặc email bạn đã nhập.</p>
      </section>
    );
  }

  const payment = booking.paymentStatus;

  return (
    <section aria-labelledby="lookup-result-title" className={cn(styles.surface, "mt-4 space-y-3 p-4 sm:p-5")} data-ui-motion="entrance">
      <h2 id="lookup-result-title" className="font-display text-lg font-semibold">Thông tin đặt sân</h2>
      <p role="status" className="sr-only">Đã tìm thấy đơn đặt sân.</p>
      <dl className={styles.fields}>
        <BookingField label="Mã đặt sân" className="col-span-full">{booking.bookingCode}</BookingField>
        <BookingField label="Sân" className="col-span-full">{booking.courtName}</BookingField>
        <BookingField label="Ngày chơi">{formatBookingDate(booking.date)}</BookingField>
        <BookingField label="Khung giờ"><BookingTime booking={booking} /></BookingField>
        <BookingField label="Trạng thái đặt sân"><BookingStatusBadge status={booking.status} /></BookingField>
        {payment && <BookingField label="Thanh toán"><BookingPaymentBadge status={payment} /></BookingField>}
        <BookingField label="Tổng tiền" className="col-span-full mt-1 border-t border-line pt-3">{formatCurrency(booking.totalCost)}</BookingField>
      </dl>
    </section>
  );
}
