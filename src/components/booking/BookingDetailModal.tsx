"use client";

import { useEffect, useId } from "react";

import { BookingDetailView } from "@/components/booking/BookingDetailView";
import { Button } from "@/components/ui/Button";
import { ModalDialog } from "@/components/ui/ModalDialog";
import {
  OperationsErrorCard,
  OperationsLoadingCard,
} from "@/components/ui/OperationsState";
import { useBookingDetail } from "@/hooks";
import { getErrorMessage } from "@/utils";

interface BookingDetailModalProps {
  bookingId: string;
  onClose: () => void;
  restoreNestedFocus?: () => void;
}

export function BookingDetailModal({
  bookingId,
  onClose,
  restoreNestedFocus,
}: BookingDetailModalProps) {
  const titleId = useId();
  const {
    data: booking,
    isLoading,
    isError,
    error,
    refetch,
  } = useBookingDetail(bookingId);

  useEffect(() => {
    if (restoreNestedFocus) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, restoreNestedFocus]);

  const overlayClass = "items-center justify-center bg-ink/40 p-4 backdrop-blur-xs";
  const panel = (
    <div
      role={restoreNestedFocus ? undefined : "dialog"}
      aria-modal={restoreNestedFocus ? undefined : true}
      aria-labelledby={restoreNestedFocus ? undefined : titleId}
      className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[12px] border border-line bg-white shadow-xl"
    >
      <div className="flex items-center justify-between border-b border-line px-6 py-4">
        <h2
          id={titleId}
          className="font-display text-[18px] font-medium leading-[26px] text-ink"
        >
          Chi tiết đặt sân
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="flex size-[36px] items-center justify-center rounded-[8px] text-ink-muted transition-colors hover:bg-surface-soft hover:text-ink"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            close
          </span>
        </button>
      </div>

      <div className="overflow-y-auto p-6">
        {isLoading && <OperationsLoadingCard embedded rows={3} />}
        {isError && (
          <OperationsErrorCard
            embedded
            title="Không thể tải chi tiết đơn"
            message={getErrorMessage(error)}
            onRetry={() => void refetch()}
          />
        )}
        {booking && <BookingDetailView booking={booking} layout="stack" />}
      </div>

      <div className="flex justify-end gap-3 border-t border-line bg-surface-bg px-6 py-4">
        <Button type="button" variant="outline" onClick={onClose}>
          Đóng
        </Button>
      </div>
    </div>
  );

  if (restoreNestedFocus) {
    return (
      <ModalDialog titleId={titleId} onClose={onClose} restoreFocus={restoreNestedFocus} className={overlayClass}>
        {panel}
      </ModalDialog>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-[100] flex ${overlayClass}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {panel}
    </div>
  );
}
