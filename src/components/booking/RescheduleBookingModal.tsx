"use client";

import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { CustomDatePicker } from "@/components/ui/CustomDatePicker";
import { Select } from "@/components/ui/Select";
import { useRescheduleBooking } from "@/hooks/useBooking";
import { useCourts } from "@/hooks/useCourt";
import { bookingService } from "@/services";
import type { BookingAdminDetail, BookingDetail, PaymentMethod, RescheduleBookingRequest, ReschedulePreview } from "@/types";
import { canRescheduleBooking, cn, formatCurrency, getErrorMessage, isBeforeBookingChangeDeadline } from "@/utils";
import { BookingField, BookingTime, formatBookingDate } from "./CustomerBookingFacts";
import { CustomerBookingDialog } from "./CustomerBookingDialog";
import styles from "./customer-booking.module.css";

interface RescheduleBookingModalProps {
  booking: BookingDetail | BookingAdminDetail;
  isStaff?: boolean;
  onClose: () => void;
  variant?: "customer";
  restoreFocus?: () => void;
}

export function RescheduleBookingModal({ booking, isStaff = false, onClose, variant, restoreFocus }: RescheduleBookingModalProps) {
  const customer = variant === "customer" && !isStaff;
  const [courtId, setCourtId] = useState(booking.courtId);
  const [date, setDate] = useState(booking.date);
  const [startTime, setStartTime] = useState(booking.startTime.slice(0, 5));
  const [endTime, setEndTime] = useState(booking.endTime.slice(0, 5));
  const [reason, setReason] = useState("");
  const [refundMethod, setRefundMethod] = useState<PaymentMethod>("Cash");
  const [refundedAt, setRefundedAt] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [refundConfirmed, setRefundConfirmed] = useState(false);
  const [preview, setPreview] = useState<ReschedulePreview | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [error, setError] = useState("");
  const [uncertain, setUncertain] = useState(false);
  const attempt = useRef<{ payload: RescheduleBookingRequest; idempotencyKey: string } | null>(null);
  const customerRequest = useRef(false);
  const { data: courts = [], isLoading: courtsLoading, isError: courtsError, error: courtsErrorDetail } = useCourts();
  const reschedule = useRescheduleBooking();
  const busy = loadingPreview || reschedule.isPending;
  const eligible = canRescheduleBooking(booking, isStaff);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (customer) return;
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    return () => previous?.focus();
  }, [customer]);

  function handleDialogKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && !busy && !uncertain) onClose();
    if (event.key !== "Tab") return;
    const controls = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]'
    ) ?? []).filter((element) => !element.closest("fieldset:disabled"));
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  async function getPreview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (customer && customerRequest.current) return;
    setError("");
    if (!eligible || endTime <= startTime ||
      !isBeforeBookingChangeDeadline(date, startTime)) {
      setError("Lịch cũ và mới phải cách hiện tại ít nhất 1 giờ; giờ kết thúc phải sau giờ bắt đầu.");
      return;
    }
    if (customer) customerRequest.current = true;
    setLoadingPreview(true);
    try {
      const result = await bookingService.getReschedulePreview(booking.bookingId, { courtId, date, startTime, endTime });
      if (!result.expectedState || typeof result.quote?.totalCost !== "number" || !result.quote.quoteFingerprint) {
        setError("Báo giá không đầy đủ. Vui lòng tải lại.");
        return;
      }
      setPreview(result);
      setRefundConfirmed(false);
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      setLoadingPreview(false);
      customerRequest.current = false;
    }
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (customer && customerRequest.current) return;
    if (!preview || (preview.requiresRefund && (!isStaff || !refundConfirmed))) return;
    setError("");
    if (!attempt.current) {
      attempt.current = {
        idempotencyKey: crypto.randomUUID(),
        payload: {
          courtId, date, startTime, endTime, reason: reason.trim() || undefined,
          totalCost: preview.quote!.totalCost,
          quoteFingerprint: preview.quote!.quoteFingerprint,
          expectedState: preview.expectedState,
          ...(preview.requiresRefund ? { refund: {
            amount: booking.totalCost,
            method: refundMethod,
            refundedAt: new Date(`${refundedAt}+07:00`).toISOString(),
            reason: refundReason.trim(),
          } } : {}),
        },
      };
    }
    if (customer) customerRequest.current = true;
    try {
      await reschedule.mutateAsync({ id: booking.bookingId, ...attempt.current });
      toast.success("Đã đổi lịch đặt sân.");
      onClose();
    } catch (cause) {
      const retrySame = !isAxiosError(cause) || !cause.response || cause.response.status >= 500;
      setUncertain(retrySame);
      if (!retrySame) {
        attempt.current = null;
        setPreview(null);
      }
      if (retrySame) {
        setError(customer
          ? "Chưa xác định được kết quả đổi lịch. Chọn Thử lại để gửi lại cùng yêu cầu."
          : "Chưa xác định kết quả. Thử lại để kiểm tra cùng yêu cầu, không hoàn tiền lần nữa.");
      } else {
        setError(`${getErrorMessage(cause)} Vui lòng xem lại báo giá và xác nhận lại.`);
      }
    } finally {
      customerRequest.current = false;
    }
  }

  const fieldClass = customer
    ? "min-h-11 w-full min-w-0 rounded-lg border border-line-strong bg-white px-3 py-2 text-base text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20 disabled:bg-surface-soft sm:text-sm"
    : "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900";
  const selectionDisabled = busy || !!preview || !eligible;
  const content = (
    <>
        {customer ? (
          <div className="rounded-lg bg-surface-soft p-3 text-sm">
            <p className="font-semibold">{booking.bookingCode} · {booking.courtName}</p>
            <p className="mt-1 text-ink-secondary">{formatBookingDate(booking.date)} · {booking.startTime.slice(0, 5)} – {booking.endTime.slice(0, 5)}</p>
          </div>
        ) : (
          <p className="mt-2 text-sm text-gray-600">{booking.bookingCode}: {booking.courtName}, {booking.date}, {booking.startTime} - {booking.endTime}</p>
        )}
        <p className={cn("mt-2 text-sm", customer ? "text-ink-secondary" : "text-gray-600")}>Đổi lịch có hiệu lực ngay. Lịch cũ và mới phải cách hiện tại ít nhất 1 giờ.</p>
        {!eligible && <p role="alert" className="mt-3 text-sm text-red-700" data-ui-motion={customer ? "notice" : undefined}>Đơn không đủ điều kiện đổi lịch. Đơn đã thanh toán cần liên hệ nhân viên.</p>}
        <form className={customer ? "mt-3 space-y-3" : "mt-5 space-y-4"} onSubmit={preview ? submit : getPreview}
          onKeyDown={customer ? (event) => {
            if (event.key !== "Escape") return;
            const trigger = event.currentTarget.querySelector<HTMLButtonElement>("button[aria-expanded='true']");
            if (!trigger) return;
            event.preventDefault();
            trigger.focus({ preventScroll: true });
          } : undefined}
        >
          <fieldset disabled={selectionDisabled} className={cn(
            customer ? "grid min-w-0 grid-cols-2 gap-3 text-ink" : "grid grid-cols-1 gap-4 sm:grid-cols-2",
            customer && preview && "hidden",
          )}>
            <div className={customer ? "col-span-2 space-y-1 text-sm" : "space-y-1 text-sm sm:col-span-2"}>
              <label htmlFor="reschedule-court">Sân</label>
              <Select id="reschedule-court" required value={String(courtId)} onChange={(event) => setCourtId(Number(event.target.value))}
                containerClassName={customer ? styles.courtSelect : undefined} className={customer ? undefined : "h-[38px] text-gray-900"}>
                {courts.filter((court) => court.status === "Active").map((court) => <option key={court.courtId} value={court.courtId}>{court.name}</option>)}
              </Select>
            </div>
            <div className={customer ? "col-span-2 space-y-1 text-sm" : "space-y-1 text-sm sm:col-span-2"}>
              <label htmlFor="reschedule-date">Ngày chơi</label>
              <CustomDatePicker
                id="reschedule-date" className={cn("relative", customer && styles.datePicker)} fullWidth value={date} onChange={setDate}
                disabled={selectionDisabled} variant={customer ? "customer" : undefined}
                monthLabelClassName={customer ? styles.monthLabel : undefined}
              />
            </div>
            <label className="space-y-1 text-sm"><span>Giờ bắt đầu</span><input required type="time" step="1800" value={startTime} onChange={(event) => setStartTime(event.target.value)} className={fieldClass} /></label>
            <label className="space-y-1 text-sm"><span>Giờ kết thúc</span><input required type="time" step="1800" value={endTime} onChange={(event) => setEndTime(event.target.value)} className={fieldClass} /></label>
            <label className={customer ? "col-span-2 space-y-1 text-sm" : "space-y-1 text-sm sm:col-span-2"}>
              <span>Lý do đổi lịch{customer && " (không bắt buộc)"}</span>
              <textarea value={reason} onChange={(event) => setReason(event.target.value)} className={fieldClass} rows={customer ? 2 : undefined} />
            </label>
          </fieldset>
          {courtsLoading && <p role={customer ? "status" : undefined} className="text-sm text-gray-600">Đang tải danh sách sân...</p>}
          {courtsError && <p role="alert" className="text-sm text-red-700" data-ui-motion={customer ? "notice" : undefined}>{getErrorMessage(courtsErrorDetail)}</p>}
          {customer && loadingPreview && <p role="status" className="text-sm text-ink-secondary">Đang tải báo giá đổi lịch…</p>}
          {customer && reschedule.isPending && <p role="status" className="text-sm text-ink-secondary">Đang gửi yêu cầu đổi lịch…</p>}
          {preview && (customer ? (
            <div className="space-y-2" data-ui-motion="entrance">
              <h3 className="text-sm font-semibold">Kiểm tra lịch mới và tổng tiền</h3>
              <dl className={cn(styles.fields, "rounded-lg border border-line bg-surface-bg p-3")}>
                <BookingField label="Lịch hiện tại">
                  <span className="block">{booking.courtName}</span>
                  <span className="block">{formatBookingDate(booking.date)}</span>
                  <BookingTime booking={booking} />
                </BookingField>
                <BookingField label="Lịch mới">
                  <span className="block">{courts.find((court) => court.courtId === courtId)?.name ?? "—"}</span>
                  <span className="block">{formatBookingDate(date)}</span>
                  <BookingTime booking={{ startTime, endTime }} />
                </BookingField>
                <BookingField label="Tổng tiền cũ">{formatCurrency(booking.totalCost)}</BookingField>
                <BookingField label="Tổng tiền mới">{formatCurrency(preview.quote!.totalCost!)}</BookingField>
              </dl>
              {preview.requiresRefund && <p role="alert" className="text-sm text-status-warning" data-ui-motion="notice">Vui lòng liên hệ nhân viên để đổi lịch cho đơn đã thanh toán.</p>}
            </div>
          ) : (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm"><p>Tổng tiền cũ: {formatCurrency(booking.totalCost)}</p><p className="mt-2 font-semibold">Tổng tiền mới: {formatCurrency(preview.quote!.totalCost!)}</p>{preview.requiresRefund && <p className="mt-2 text-amber-800">Phải hoàn đủ {formatCurrency(booking.totalCost)} ngoài hệ thống. Hóa đơn thay thế chưa thanh toán; thu mới là thao tác riêng.</p>}</div>
          ))}
          {preview?.requiresRefund && isStaff && <fieldset disabled={busy || uncertain} className="space-y-3">
            <legend className="mb-2 font-medium">Chứng cứ hoàn tiền</legend>
            <label className="block space-y-1 text-sm"><span>Phương thức hoàn</span><Select value={refundMethod} onChange={(event) => setRefundMethod(event.target.value as PaymentMethod)} className="h-[38px] text-gray-900"><option value="Cash">Tiền mặt</option><option value="Bank">Chuyển khoản</option></Select></label>
            <label className="block space-y-1 text-sm"><span>Thời điểm hoàn (giờ Việt Nam)</span><input required type="datetime-local" value={refundedAt} onChange={(event) => setRefundedAt(event.target.value)} className={fieldClass} /></label>
            <label className="block space-y-1 text-sm"><span>Lý do hoàn</span><input required value={refundReason} onChange={(event) => setRefundReason(event.target.value)} className={fieldClass} /></label>
            <label className="flex items-start gap-2 text-sm"><input required type="checkbox" checked={refundConfirmed} onChange={(event) => setRefundConfirmed(event.target.checked)} />Đã hoàn đủ tiền ngoài hệ thống; nếu lưu thất bại phải đối chiếu, không hoàn lần nữa.</label>
          </fieldset>}
          {error && <p role="alert" className="text-sm text-red-700" data-ui-motion={customer ? "notice" : undefined}>{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" className="w-auto" disabled={busy || uncertain} onClick={onClose}>Đóng</Button>
            {preview && <Button type="button" variant="outline" className="w-auto" disabled={busy || uncertain} onClick={() => { setPreview(null); attempt.current = null; setError(""); }}>Sửa lịch</Button>}
            <Button type="submit" className="w-auto" disabled={busy || (!uncertain && (!eligible || courtsLoading || courtsError || !courts.some((court) => court.courtId === courtId && court.status === "Active"))) || (!!preview?.requiresRefund && (!isStaff || !refundConfirmed))}>{busy ? "Đang xử lý..." : uncertain ? "Thử lại" : preview ? (customer ? "Xác nhận đổi lịch" : "Xác nhận tổng tiền") : "Xem báo giá"}</Button>
          </div>
        </form>
    </>
  );

  if (customer) {
    return (
      <CustomerBookingDialog title="Đổi lịch đặt sân" onClose={onClose} busy={busy || uncertain} restoreFocus={restoreFocus}>
        {content}
      </CustomerBookingDialog>
    );
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/60 p-4">
      <section ref={dialogRef} tabIndex={-1} onKeyDown={handleDialogKeyDown} role="dialog" aria-modal="true" aria-labelledby="reschedule-title" className="max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-xl border border-gray-200 bg-white p-6">
        <h2 id="reschedule-title" className="text-xl font-semibold text-gray-900">Đổi lịch đặt sân</h2>
        {content}
      </section>
    </div>
  );
}
