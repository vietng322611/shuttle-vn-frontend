"use client";

import Link from "next/link";
import { useCallback, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/Button";
import { useAllMyBookings, useCancelBooking } from "@/hooks/useBooking";
import { canRescheduleBooking, cn, getErrorMessage } from "@/utils";
import type { BookingDetail } from "@/types";
import { BookingListToolbar, type BookingFilter } from "./BookingListToolBar";
import { BookingCard, type CustomerBookingAction } from "./BookingCard";
import { BookingTime, formatBookingDate } from "./CustomerBookingFacts";
import { CustomerBookingDialog } from "./CustomerBookingDialog";
import { CustomerBookingDocument } from "./CustomerBookingDocument";
import { RescheduleBookingModal } from "./RescheduleBookingModal";
import styles from "./customer-booking.module.css";

const PAGE_SIZE = 10;

export function BookingHistoryList() {
  const [activeTab, setActiveTab] = useState<BookingFilter>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selection, setSelection] = useState<{ action: CustomerBookingAction; booking: BookingDetail } | null>(null);
  const [cancelError, setCancelError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const cancelling = useRef(false);
  const { data: bookings = [], isPending, isFetching, isError, error, refetch } = useAllMyBookings();
  const cancel = useCancelBooking();

  const filtered = useMemo(() => bookings.filter((booking) =>
    (activeTab === "all" || booking.status === activeTab) &&
    booking.bookingCode.toLowerCase().includes(search.toLowerCase())
  ), [bookings, activeTab, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageBookings = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const isRefreshing = isFetching && !isPending && !isError && pageBookings.length > 0;

  function open(action: CustomerBookingAction, booking: BookingDetail, trigger: HTMLButtonElement) {
    opener.current = trigger;
    setCancelError("");
    setSelection({ action, booking });
  }

  const restoreFocus = useCallback(() => {
    const trigger = opener.current;
    const fallback = heading.current;
    // An action can disappear when a mutation refreshes the current filter.
    requestAnimationFrame(() => {
      if (trigger?.isConnected && !trigger.matches(":disabled")) {
        trigger.focus({ preventScroll: true });
      } else {
        fallback?.focus();
      }
    });
  }, []);

  function close() {
    if (!cancelling.current) setSelection(null);
  }

  async function confirmCancellation() {
    if (cancelling.current || selection?.action !== "cancel") return;
    const booking = bookings.find((item) => item.bookingId === selection.booking.bookingId);
    if (!booking || !canRescheduleBooking(booking)) {
      setCancelError("Đơn không còn đủ điều kiện hủy. Vui lòng kiểm tra lại lịch sử đặt sân.");
      return;
    }

    cancelling.current = true;
    setCancelError("");
    try {
      await cancel.mutateAsync({
        id: booking.bookingId,
        payload: { reason: "Khách yêu cầu hủy trên website", expectedState: booking.expectedState },
        idempotencyKey: crypto.randomUUID(),
      });
      toast.success("Đã hủy đặt sân.");
      setSelection(null);
    } catch (cause) {
      const message = getErrorMessage(cause);
      setCancelError(message);
      toast.error(message);
    } finally {
      cancelling.current = false;
    }
  }

  return (
    <div className={styles.history}>
      <header className={cn(styles.pageHeader, styles.historyHeader)}>
        <h1 ref={heading} tabIndex={-1}>Lịch sử đặt sân</h1>
        <Link
          href="/courts"
          data-ui-button=""
          className={buttonVariants()}
        >
          Đặt sân
        </Link>
        <p>Quản lý các lượt đặt sân của bạn.</p>
      </header>

      <BookingListToolbar
        activeTab={activeTab}
        onTabChange={(tab) => { setActiveTab(tab); setPage(1); }}
        search={search}
        onSearchChange={(value) => { setSearch(value); setPage(1); }}
      />

      {isRefreshing && <p role="status" className="sr-only">Đang cập nhật lịch sử đặt sân…</p>}
      <div className={cn("mt-4 space-y-3", isRefreshing && styles.refreshing)}>
        {isPending && (
          <div role="status" className={cn(styles.surface, "space-y-3 p-5 text-sm text-ink-secondary")}>
            <p>Đang tải lịch sử đặt sân…</p>
            <div aria-hidden="true" className="h-3 w-1/3 animate-pulse rounded bg-surface-soft" />
            <div aria-hidden="true" className="h-3 w-2/3 animate-pulse rounded bg-surface-soft" />
          </div>
        )}
        {isError && (
          <div className={cn(styles.surface, "space-y-2 p-5")} data-ui-motion="notice">
            <div role="alert">
              <h2 className="text-base font-semibold">Không tải được lịch sử đặt sân</h2>
              <p className="text-sm text-ink-secondary">{getErrorMessage(error)}</p>
            </div>
            <Button type="button" variant="outline" disabled={isFetching} onClick={() => { void refetch(); }}>
              {isFetching ? "Đang tải…" : "Thử lại"}
            </Button>
          </div>
        )}
        {!isPending && !isError && filtered.length === 0 && (
          <div role="status" className={cn(styles.surface, "p-5")} data-ui-motion="notice">
            <h2 className="text-base font-semibold">
              {bookings.length === 0 ? "Bạn chưa có lượt đặt sân nào" : "Không có đơn phù hợp"}
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {bookings.length === 0
                ? "Các lượt đặt sân của bạn sẽ xuất hiện tại đây."
                : "Hãy kiểm tra mã đặt sân hoặc chọn trạng thái khác."}
            </p>
          </div>
        )}
        {pageBookings.map((booking) => (
          <BookingCard key={booking.bookingId} booking={booking} onAction={open} />
        ))}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Phân trang lịch sử" className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm tabular-nums">
          <Button type="button" variant="outline" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
            Trang trước
          </Button>
          <span role="status" className="px-1 text-ink-secondary">Trang {currentPage}/{totalPages}</span>
          <Button type="button" variant="outline" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
            Trang sau
          </Button>
        </nav>
      )}

      <p className="mt-4 text-sm text-ink-secondary">
        Bạn có thể đổi lịch hoặc hủy đơn chưa thanh toán trước giờ chơi ít nhất 1 giờ. Với đơn đã thanh toán, vui lòng liên hệ nhân viên.
      </p>

      {(selection?.action === "detail" || selection?.action === "invoice") && (
        <CustomerBookingDocument booking={selection.booking} mode={selection.action} onClose={close} restoreFocus={restoreFocus} />
      )}
      {selection?.action === "cancel" && (
        <CustomerBookingDialog title="Hủy đặt sân?" onClose={close} busy={cancel.isPending} initialFocus="[data-keep-booking]" restoreFocus={restoreFocus}>
          <div className="space-y-3 text-sm">
            <div className="rounded-lg bg-surface-soft p-3">
              <p className="font-semibold">{selection.booking.bookingCode} · {selection.booking.courtName}</p>
              <p className="mt-1 text-ink-secondary">{formatBookingDate(selection.booking.date)} · <BookingTime booking={selection.booking} /></p>
            </div>
            <p className="text-ink-secondary">Sau khi hủy, khung giờ này sẽ không còn được giữ cho bạn.</p>
            {cancelError && <p role="alert" className="text-status-danger" data-ui-motion="notice">{cancelError}</p>}
            {cancel.isPending && <p role="status" className="text-ink-secondary">Đang gửi yêu cầu hủy…</p>}
            <div className="flex flex-wrap justify-end gap-2">
              <Button type="button" variant="outline" data-keep-booking="" onClick={close} disabled={cancel.isPending}>Giữ đơn</Button>
              <Button type="button" variant="danger" loading={cancel.isPending} onClick={() => { void confirmCancellation(); }}>
                {cancel.isPending ? "Đang hủy…" : "Xác nhận hủy"}
              </Button>
            </div>
          </div>
        </CustomerBookingDialog>
      )}
      {selection?.action === "reschedule" && (
        <RescheduleBookingModal booking={selection.booking} onClose={close} variant="customer" restoreFocus={restoreFocus} />
      )}
    </div>
  );
}
