"use client";

import { useEffect, useId, useState } from "react";
import { Button } from "@/components/ui/Button";
import { canRescheduleBooking, cn, formatCurrency } from "@/utils";
import type { BookingDetail } from "@/types";
import { BookingField, BookingPaymentBadge, BookingStatusBadge, BookingTime, formatBookingDate } from "./CustomerBookingFacts";
import styles from "./customer-booking.module.css";

export type CustomerBookingAction = "detail" | "invoice" | "cancel" | "reschedule";

interface BookingCardProps {
  booking: BookingDetail;
  onAction: (action: CustomerBookingAction, booking: BookingDetail, trigger: HTMLButtonElement) => void;
}

export function BookingCard({ booking, onAction }: BookingCardProps) {
  const codeId = useId();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const deadline = new Date(`${booking.date}T${booking.startTime.slice(0, 5)}:00+07:00`).getTime() - 3600000;
    const delay = deadline - Date.now() + 1;
    if (!Number.isFinite(delay) || delay <= 0) return;
    const timer = setTimeout(() => setNow(Date.now()), Math.min(delay, 2147483647));
    return () => clearTimeout(timer);
  }, [booking.date, booking.startTime, now]);

  const paymentStatus = booking.paymentStatus ?? booking.invoice?.status;
  const canChangeBooking =
    (booking.status === "Pending" || booking.status === "Confirmed") && paymentStatus !== "Paid";
  const canChangeNow = canRescheduleBooking(booking, false, now);
  const canViewInvoice = booking.paymentStatus !== null && booking.paymentStatus !== undefined;
  const actionClass = "max-sm:h-11";

  return (
    <article aria-labelledby={codeId} className={cn(styles.surface, styles.record)}>
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <h2 id={codeId} className="font-sans text-sm font-semibold tabular-nums">{booking.bookingCode}</h2>
          <BookingStatusBadge status={booking.status} />
        </div>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[13px] text-ink-secondary">Tổng tiền</span>
          <strong className="text-base font-semibold tabular-nums">{formatCurrency(booking.totalCost)}</strong>
        </p>
      </header>
      <dl className={cn(styles.fields, styles.recordFields, "border-t border-line pt-2")}>
        <BookingField label="Sân" className="min-w-0">{booking.courtName}</BookingField>
        <BookingField label="Ngày chơi">{formatBookingDate(booking.date)}</BookingField>
        <BookingField label="Khung giờ"><BookingTime booking={booking} /></BookingField>
        {paymentStatus && (
          <BookingField label="Thanh toán"><BookingPaymentBadge status={paymentStatus} /></BookingField>
        )}
      </dl>
      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-2 max-sm:justify-start">
        {canChangeBooking && !canChangeNow && (
          <p className="mr-auto basis-full text-[13px] text-ink-secondary sm:basis-auto">
            Đã hết thời hạn đổi lịch hoặc hủy đơn.
          </p>
        )}
        <Button type="button" variant="outline" size="sm" className={actionClass} onClick={(event) => onAction("detail", booking, event.currentTarget)}>
          Chi tiết
        </Button>
        {canViewInvoice && (
          <Button type="button" variant="outline" size="sm" className={actionClass} onClick={(event) => onAction("invoice", booking, event.currentTarget)}>
            Hóa đơn
          </Button>
        )}
        {canChangeBooking && (
          <>
            <Button
              type="button" variant="outline" size="sm" className={actionClass} disabled={!canChangeNow}
              onClick={(event) => { if (canRescheduleBooking(booking)) onAction("reschedule", booking, event.currentTarget); }}
            >
              Đổi lịch
            </Button>
            <Button
              type="button" variant="ghost" size="sm" className={cn(actionClass, "text-status-danger hover:bg-status-danger-soft hover:text-status-danger")}
              disabled={!canChangeNow}
              onClick={(event) => { if (canRescheduleBooking(booking)) onAction("cancel", booking, event.currentTarget); }}
            >
              Hủy đặt
            </Button>
          </>
        )}
      </div>
    </article>
  );
}
