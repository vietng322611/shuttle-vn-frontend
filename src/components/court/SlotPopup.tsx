"use client";

import { useEffect, useId, useRef, type RefObject } from "react";
import { Button } from "@/components/ui/Button";
import { usePricePreview } from "@/hooks/useBooking";
import type { CourtSlot } from "@/types";
import { formatCurrency, formatDate } from "@/utils";
import styles from "./court-selection.module.css";

const SLOT_MIN = 30;
const DURATION_OPTIONS = [60, 90, 120, 150, 180];

function toHHMM(totalMin: number) {
  const hours = String(Math.floor(totalMin / 60)).padStart(2, "0");
  const minutes = String(totalMin % 60).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function consecutiveMinutes(slots: CourtSlot[], startTime: string) {
  const start = slots.findIndex((slot) => slot.startTime === startTime);
  if (start < 0) return 0;

  let minutes = 0;
  for (const slot of slots.slice(start, start + DURATION_OPTIONS[DURATION_OPTIONS.length - 1] / SLOT_MIN)) {
    if (slot.displayStatus !== "AVAILABLE") break;
    minutes += SLOT_MIN;
  }
  return minutes;
}

export interface SlotPopupState {
  courtId: number;
  date: string;
  courtName: string;
  startMinutes: number;
  anchorEl: HTMLElement;
}

interface SlotPopupProps {
  state: SlotPopupState;
  customer: boolean;
  slots?: CourtSlot[];
  selectedDuration: number;
  availabilityError: boolean;
  focusFallback: RefObject<HTMLDivElement | null>;
  onSelectDuration: (idx: number) => void;
  onReserve: (durationMinutes: number) => void;
  onClose: () => void;
}

export function SlotPopup({
  state,
  customer,
  slots,
  selectedDuration,
  availabilityError,
  focusFallback,
  onSelectDuration,
  onReserve,
  onClose,
}: SlotPopupProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const contextId = useId();
  const startTime = toHHMM(state.startMinutes);
  const maxDuration = consecutiveMinutes(slots ?? [], startTime);
  const duration = DURATION_OPTIONS[selectedDuration];
  const endTime = duration <= maxDuration ? toHHMM(state.startMinutes + duration) : "";
  const pricePreview = usePricePreview({ courtId: state.courtId, date: state.date, startTime, endTime });
  const quotedPrice = pricePreview.data?.totalCost;
  const hasQuote = endTime && !pricePreview.isFetching && !pricePreview.isError && typeof quotedPrice === "number";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => {
      dialog.close();
      const focusTarget = state.anchorEl.isConnected ? state.anchorEl : focusFallback.current;
      focusTarget?.focus({ preventScroll: true });
    };
  }, [state.anchorEl, focusFallback]);

  const priceUnavailable = endTime && !pricePreview.isFetching && !hasQuote;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      data-dialog-state="open"
      data-customer-slot-popup={customer ? "" : undefined}
      aria-labelledby={titleId}
      aria-describedby={contextId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className={styles.dialogBody}>
        <div className={styles.dialogHeader}>
          <h2 id={titleId}>Chọn thời lượng</h2>
          <Button type="button" variant="ghost" className={styles.close} aria-label="Đóng chọn thời lượng" onClick={onClose}>
            <span className="material-symbols-outlined" aria-hidden="true">close</span>
          </Button>
        </div>
        <p id={contextId} className={styles.selectionContext}>
          <strong>{state.courtName}</strong>
          <span>{formatDate(`${state.date}T00:00:00`)} · {endTime ? `${startTime}–${endTime}` : `Bắt đầu lúc ${startTime}`}</span>
        </p>

        <fieldset>
          <legend>Thời lượng chơi</legend>
          <div className={styles.durationOptions}>
            {DURATION_OPTIONS.map((minutes, index) => (
              <label key={minutes} className={styles.duration}>
                <input
                  type="radio"
                  name={titleId}
                  checked={selectedDuration === index && minutes <= maxDuration}
                  disabled={availabilityError || minutes > maxDuration}
                  onChange={() => onSelectDuration(index)}
                />
                <span>{minutes} phút</span>
              </label>
            ))}
          </div>
        </fieldset>

        {availabilityError ? (
          <p role="alert" className={styles.quoteError} data-ui-motion={customer ? "notice" : undefined}>
            Không thể cập nhật lịch sân. Hãy đóng hộp thoại và tải lại lịch.
          </p>
        ) : !endTime ? (
          <p role="status" className={styles.unavailable} data-ui-motion={customer ? "notice" : undefined}>
            {maxDuration < DURATION_OPTIONS[0]
              ? "Khung giờ này không đủ 60 phút trống liên tiếp. Vui lòng chọn giờ khác."
              : "Thời lượng này không còn trống. Vui lòng chọn thời lượng khác."}
          </p>
        ) : (
          <div className={styles.quote}>
            <div
              className={styles.quoteAmount}
              role="status"
              aria-atomic="true"
              data-quote-pending={customer && pricePreview.isFetching ? "" : undefined}
            >
              <span>Giá tạm tính</span>
              <strong>{hasQuote ? formatCurrency(quotedPrice) : pricePreview.isFetching ? "Đang tải báo giá…" : "—"}</strong>
            </div>
            {priceUnavailable && (
              <div className={styles.quoteError} data-ui-motion={customer ? "notice" : undefined}>
                <p role="alert">Không tải được báo giá. Vui lòng thử lại.</p>
                <Button type="button" variant="outline" onClick={() => void pricePreview.refetch()}>Tải lại báo giá</Button>
              </div>
            )}
          </div>
        )}

        <Button type="button" fullWidth className={styles.reserve} disabled={!hasQuote || availabilityError} onClick={() => onReserve(duration)}>
          Tiếp tục đặt sân
        </Button>
      </div>
    </dialog>
  );
}
