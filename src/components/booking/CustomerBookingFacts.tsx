import type { ReactNode } from "react";
import { Badge } from "@/components/ui/Badge";
import { BOOKING_STATUS_LABEL, INVOICE_STATUS_LABEL } from "@/config/app";
import type { BookingDetail, BookingStatus, InvoiceStatus } from "@/types";
import { calcHourDiff, formatDate } from "@/utils";

export function formatBookingDate(date: string) {
  return date ? formatDate(`${date}T00:00:00`) : "—";
}

export function BookingField({ label, children, className }: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function BookingStatusBadge({ status }: { status: BookingStatus }) {
  return <Badge status={status}>{BOOKING_STATUS_LABEL[status]}</Badge>;
}

export function BookingPaymentBadge({ status }: { status: InvoiceStatus }) {
  return <Badge status={status}>{INVOICE_STATUS_LABEL[status]}</Badge>;
}

export function BookingTime({ booking }: { booking: Pick<BookingDetail, "startTime" | "endTime"> }) {
  const { startTime, endTime } = booking;
  const minutes = Math.round(calcHourDiff(startTime, endTime) * 60);

  return (
    <>
      {startTime.slice(0, 5)} – {endTime.slice(0, 5)}
      {Number.isFinite(minutes) && minutes > 0 && (
        <span className="block text-[13px] font-normal text-ink-secondary">{minutes} phút</span>
      )}
    </>
  );
}
