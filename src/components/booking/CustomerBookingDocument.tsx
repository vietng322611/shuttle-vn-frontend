"use client";

import { Button } from "@/components/ui/Button";
import { PAYMENT_METHOD_LABEL } from "@/config/app";
import { useBooking, useBookingInvoice } from "@/hooks/useBooking";
import type { BookingDetail } from "@/types";
import { cn, formatCurrency, formatDateTimeVN, getErrorMessage } from "@/utils";
import { CustomerBookingDialog } from "./CustomerBookingDialog";
import { BookingField, BookingPaymentBadge, BookingStatusBadge, BookingTime, formatBookingDate } from "./CustomerBookingFacts";
import styles from "./customer-booking.module.css";

interface CustomerBookingDocumentProps {
  booking: BookingDetail;
  mode: "detail" | "invoice";
  onClose: () => void;
  restoreFocus: () => void;
}

function DocumentError({ message, retry, fetching }: { message: string; retry: () => void; fetching: boolean }) {
  return (
    <div className="space-y-3">
      <p role="alert" className="text-sm text-status-danger" data-ui-motion="notice">{message}</p>
      <Button type="button" variant="outline" disabled={fetching} onClick={retry}>
        {fetching ? "Đang tải…" : "Thử lại"}
      </Button>
    </div>
  );
}

function BookingDetails({ id }: { id: string }) {
  const { data: booking, isPending, isError, error, isFetching, refetch } = useBooking(id);
  if (isPending) return <p role="status" className="text-sm text-ink-secondary">Đang tải thông tin đặt sân…</p>;
  if (isError || !booking) {
    return <DocumentError message={error ? getErrorMessage(error) : "Không tìm thấy đơn đặt sân."} fetching={isFetching} retry={() => { void refetch(); }} />;
  }
  const payment = booking.paymentStatus ?? booking.invoice?.status;
  return (
    <dl className={styles.fields} data-ui-motion="entrance">
      <BookingField label="Mã đặt sân" className="col-span-full">{booking.bookingCode}</BookingField>
      <BookingField label="Sân" className="col-span-full">{booking.courtName}</BookingField>
      <BookingField label="Ngày chơi">{formatBookingDate(booking.date)}</BookingField>
      <BookingField label="Khung giờ"><BookingTime booking={booking} /></BookingField>
      <BookingField label="Trạng thái đặt sân"><BookingStatusBadge status={booking.status} /></BookingField>
      <BookingField label="Thanh toán">{payment ? <BookingPaymentBadge status={payment} /> : "Chưa có hóa đơn"}</BookingField>
      <BookingField label="Tổng tiền" className="col-span-full mt-1 border-t border-line pt-3">{formatCurrency(booking.totalCost)}</BookingField>
    </dl>
  );
}

function BookingInvoice({ booking }: { booking: BookingDetail }) {
  const { data: invoice, isPending, isError, error, isFetching, refetch } = useBookingInvoice(booking.bookingId);
  if (isPending) return <p role="status" className="text-sm text-ink-secondary">Đang tải hóa đơn…</p>;
  if (isError || !invoice) {
    return <DocumentError message={error ? getErrorMessage(error) : "Không tìm thấy hóa đơn của đơn đặt sân này."} fetching={isFetching} retry={() => { void refetch(); }} />;
  }
  return (
    <dl className={cn(styles.fields, "gap-y-3")} data-ui-motion="entrance">
      <BookingField label="Mã hóa đơn" className="col-span-full">{invoice.invoiceCode || "—"}</BookingField>
      <BookingField label="Mã đặt sân" className="col-span-full">{booking.bookingCode}</BookingField>
      <BookingField label="Trạng thái hóa đơn">{invoice.status ? <BookingPaymentBadge status={invoice.status} /> : "—"}</BookingField>
      <BookingField label="Phương thức">{invoice.paymentMethod ? PAYMENT_METHOD_LABEL[invoice.paymentMethod] ?? invoice.paymentMethod : "—"}</BookingField>
      <BookingField label="Ngày lập">{invoice.issuedAt ? formatDateTimeVN(invoice.issuedAt) : "—"}</BookingField>
      <BookingField label="Ngày thanh toán">{invoice.paidAt ? formatDateTimeVN(invoice.paidAt) : "—"}</BookingField>
      <BookingField label="Tổng tiền" className="col-span-full mt-1 border-t border-line pt-3">
        {typeof invoice.totalCost === "number" ? formatCurrency(invoice.totalCost) : "—"}
      </BookingField>
    </dl>
  );
}

export function CustomerBookingDocument({ booking, mode, onClose, restoreFocus }: CustomerBookingDocumentProps) {
  return (
    <CustomerBookingDialog title={mode === "invoice" ? "Hóa đơn" : "Chi tiết đặt sân"} onClose={onClose} restoreFocus={restoreFocus}>
      {mode === "invoice" ? <BookingInvoice booking={booking} /> : <BookingDetails id={booking.bookingId} />}
    </CustomerBookingDialog>
  );
}
