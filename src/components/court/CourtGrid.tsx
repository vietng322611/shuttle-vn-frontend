"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { useCourtGrid } from "@/hooks/useCourt";
import { CourtSlotCell } from "./CourtSlotCell";
import { SlotPopup, SlotPopupState } from "./SlotPopup";
import { SlotDisplayStatus } from "@/types";
import { DAY_OF_WEEK_LABEL } from "@/config/app";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { cn, formatDateTimeVN, getErrorMessage, getTodayVN, hasBookingEnded } from "@/utils";
import { Button } from "@/components/ui/Button";
import { useAllMyBookings } from "@/hooks/useBooking";
import {
  OperationsEmptyCard,
  OperationsErrorCard,
  OperationsLoadingCard,
} from "@/components/ui/OperationsState";
import { toast } from "sonner";
import styles from "./court-selection.module.css";

const START_HOUR = 5;
const END_HOUR = 22;
const SLOT_MIN = 30;
const TOTAL_SLOTS = ((END_HOUR - START_HOUR) * 60) / SLOT_MIN;

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function toHHMM(totalMin: number) {
  return `${pad(Math.floor(totalMin / 60))}:${pad(totalMin % 60)}`;
}
function slotKey(i: number) {
  const totalMin = START_HOUR * 60 + i * SLOT_MIN;
  return toHHMM(totalMin);
}

interface CourtGridProps {
  date: string;
  showBookingDetails?: boolean;
  readOnly?: boolean;
  variant?: "customer";
}

export function CourtGrid({ date, showBookingDetails = false, readOnly = false, variant }: CourtGridProps) {
  const customer = variant === "customer";
  const router = useRouter();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const role = useAuthStore((state) => state.user?.role);
  const { data, isLoading, isFetching, isError, error, refetch } = useCourtGrid(date);
  const showOwnBookings = customer && isAuthenticated && role === "Customer";
  const { data: ownBookings } = useAllMyBookings(showOwnBookings && !!data?.courts.some(
    ({ slots }) => slots.some((slot) => slot.displayStatus === "BOOKED" && slot.bookingId),
  ));
  const ownBookingIds = new Set(showOwnBookings ? ownBookings?.map(({ bookingId }) => bookingId) : []);

  const [popup, setPopup] = useState<SlotPopupState | null>(null);
  const [selectedDuration, setSelectedDuration] = useState(0);
  const autoScrolledDateRef = useRef("");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const now = new Date();
  const [hours, minutes] = customer
    ? formatDateTimeVN(now.toISOString()).slice(-5).split(":").map(Number)
    : [now.getHours(), now.getMinutes()];
  const nowTotalMin = hours * 60 + minutes;
  const localToday = customer ? getTodayVN() : `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const nowSlotOffset = (nowTotalMin - START_HOUR * 60) / SLOT_MIN;
  const nowSlotIndex = Math.floor(nowSlotOffset);
  const nowFrac = nowSlotOffset - nowSlotIndex;

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || (customer && !data?.courts.length)) return;

    if (autoScrolledDateRef.current !== date) {
      const firstAllowedMinute = date === localToday
        ? Math.ceil((nowTotalMin + 1) / SLOT_MIN) * SLOT_MIN
        : START_HOUR * 60;
      const slotIndex = Math.max(0, Math.floor((firstAllowedMinute - START_HOUR * 60) / SLOT_MIN));
      container.scrollLeft = slotIndex * 72;
      autoScrolledDateRef.current = date;
    }
  }, [customer, date, data, localToday, nowTotalMin]);

  const dateObj = new Date(`${date}T00:00:00`);
  const dayLabel =
    DAY_OF_WEEK_LABEL[dateObj.getDay() as keyof typeof DAY_OF_WEEK_LABEL];
  const dateLabel = `${pad(dateObj.getDate())}/${pad(
    dateObj.getMonth() + 1
  )}/${dateObj.getFullYear()}`;

  const handleClickAvailable = useCallback(
    (
      e: React.MouseEvent,
      courtId: number,
      courtName: string,
      startMin: number,
    ) => {
      e.stopPropagation();
      setSelectedDuration(0);
      setPopup({
        courtId,
        date,
        courtName,
        startMinutes: startMin,
        anchorEl: e.currentTarget as HTMLElement,
      });
    },
    [date]
  );

  function handleReserve(durationMinutes: number) {
    if (!popup || durationMinutes <= 0) return;
    const current = new Date();
    const currentMinutes = current.getHours() * 60 + current.getMinutes();
    const startTime = toHHMM(popup.startMinutes);
    const past = customer
      ? hasBookingEnded(popup.date, startTime)
      : popup.date < localToday || (popup.date === localToday && popup.startMinutes <= currentMinutes);
    if (past) {
      toast.error("Khung giờ này đã qua. Vui lòng chọn giờ khác.");
      setPopup(null);
      return;
    }
    const endTime = toHHMM(popup.startMinutes + durationMinutes);
    const path = isAuthenticated ? "/booking" : "/booking/guest";
    router.push(`${path}?courtId=${popup.courtId}&date=${popup.date}&startTime=${startTime}&endTime=${endTime}`);
    setPopup(null);
  }

  if (!customer && isLoading) {
    return (
      <OperationsLoadingCard
        title="Lịch sân theo ngày"
        subtitle="Đang tải dữ liệu…"
        rows={4}
      />
    );
  }

  if (!isLoading && (!data || (!customer && isError))) {
    return (
      <OperationsErrorCard
        title="Không thể tải lịch sân"
        message={getErrorMessage(error)}
        secondaryMessage={customer ? "" : undefined}
        footerNote={customer ? "" : undefined}
        retryLabel={customer ? "Tải lại lịch" : undefined}
        onRetry={() => void refetch()}
        className={customer ? styles.errorCard : undefined}
      />
    );
  }

  const courts = data?.courts ?? [];
  const gridHasError = customer && isError;
  const activePopup = popup?.date === date ? popup : null;
  const selectedSlots = activePopup ? courts.find(({ court }) => court.courtId === activePopup.courtId)?.slots : undefined;
  const CourtNameCell = customer ? "th" : "td";
  const refreshStatus = customer && (
    <div className={styles.refreshStatus}>
      <span role="status">{isFetching && !isLoading ? "Đang cập nhật lịch sân…" : ""}</span>
      {gridHasError && (
        <div className={styles.refreshError} data-ui-motion="notice">
          <p role="alert">Không thể cập nhật lịch sân. Vui lòng tải lại để chọn giờ.</p>
          <Button type="button" variant="outline" disabled={isFetching} onClick={() => void refetch()}>
            Tải lại lịch
          </Button>
        </div>
      )}
    </div>
  );

  if (courts.length === 0 && !isLoading && !activePopup) {
    return (
      <>
        {refreshStatus}
        <OperationsEmptyCard
          headerTitle={customer ? undefined : `${dayLabel} · ${dateLabel}`}
          headerSubtitle="34 khung giờ · 05:00–22:00"
          icon="calendar_month"
          title="Chưa có dữ liệu sân"
          description={customer ? "Chưa có sân để hiển thị cho ngày đã chọn. Bạn có thể chọn ngày khác." : "Không tìm thấy sân hoạt động cho ngày đã chọn."}
          className={customer ? styles.emptyCard : undefined}
        />
      </>
    );
  }

  return (
    <>
      {refreshStatus}
      <div className={cn("overflow-hidden rounded-[12px] border border-line bg-white", customer && styles.frame)}>
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-[18px] font-medium leading-[26px] text-ink">
              {dayLabel}
            </span>
            <span className="font-sans text-[14px] font-medium text-ink-secondary tabular-nums">
              {dateLabel}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-sans text-[12px] text-ink-secondary">
            <span className="tabular-nums">34 khung giờ · 05:00–22:00</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block size-[7px] animate-pulse rounded-full bg-brand"
                aria-hidden="true"
              />
              Cập nhật mỗi 30 giây
            </span>
          </div>
        </div>

        {/* Scrollable grid */}
        <div
          ref={scrollContainerRef}
          className={cn("overflow-x-auto", customer && styles.gridScroll)}
          role={customer ? "region" : undefined}
          aria-label={customer ? "Lịch sân theo giờ" : undefined}
          aria-describedby={customer ? "court-grid-hint" : undefined}
          tabIndex={customer ? 0 : undefined}
        >
          <table className={cn("border-collapse", customer && styles.table)} style={{ tableLayout: "fixed" }}>
            {customer && <caption className="sr-only">Lịch sân · {dayLabel}, {dateLabel}</caption>}
            <thead>
              <tr>
                {/* Corner */}
                <th
                  scope="col"
                  className="sticky left-0 z-[11] border-b border-line border-r border-line bg-surface-bg px-4 py-3 text-left font-sans text-[12px] font-semibold leading-[16px] text-ink-secondary"
                  style={customer ? undefined : { width: 148, minWidth: 148 }}
                >
                  Sân
                </th>
                {Array.from({ length: TOTAL_SLOTS }, (_, i) => {
                  const totalMin = START_HOUR * 60 + i * SLOT_MIN;
                  const isHour = totalMin % 60 === 0;
                  return (
                    <th
                      key={i}
                      scope="col"
                      className={`whitespace-nowrap border-b border-line bg-surface-bg py-2.5 text-center font-sans text-[12px] leading-[16px] tabular-nums ${
                        isHour
                          ? "border-r border-line-strong font-semibold text-ink"
                          : "border-r border-line font-normal text-ink-secondary"
                      }`}
                      style={{ width: 72, minWidth: 72 }}
                    >
                      {slotKey(i)}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {customer && isLoading && (
                <tr aria-hidden="true" className="animate-pulse">
                  <th scope="row"><span className={styles.placeholderName} /></th>
                  {Array.from({ length: TOTAL_SLOTS }, (_, index) => <td key={index} className={styles.placeholderSlot}>—</td>)}
                </tr>
              )}
              {courts.map((court) => (
                <tr key={court.court.courtId}>
                  {/* Court info cell */}
                  <CourtNameCell
                    scope={customer ? "row" : undefined}
                    className="sticky left-0 z-[5] border-b border-line border-r border-line bg-white px-4 py-2.5"
                    style={customer ? undefined : { height: 56, minWidth: 148 }}
                  >
                    <div className="font-sans text-[14px] font-semibold leading-[20px] text-ink">
                      {court.court.name}
                    </div>
                    {court.court.description && (
                      <div className={cn("font-sans text-[12px] leading-[16px] text-ink-secondary", !customer && "truncate")}>
                        {court.court.description}
                      </div>
                    )}
                  </CourtNameCell>

                  {Array.from({ length: TOTAL_SLOTS }, (_, i) => {
                    const totalMin = START_HOUR * 60 + i * SLOT_MIN;
                    const isHour = totalMin % 60 === 0;
                    const slotFound = court.slots.find(
                      (s) => s.startTime === slotKey(i)
                    );
                    const slotIsPast = date < localToday || (date === localToday && totalMin <= nowTotalMin);
                    const slotStatus: SlotDisplayStatus =
                      slotFound?.displayStatus === "BOOKED"
                        ? "BOOKED"
                        : slotIsPast
                        ? "CLOSED"
                        : slotFound?.displayStatus ?? "CLOSED";
                    const bookedByCustomer = slotFound?.bookingId && ownBookingIds.has(slotFound.bookingId);
                    const displayStatus = slotStatus === "BOOKED" ? (bookedByCustomer ? "mine" : "booked")
                      : slotIsPast ? "past" : slotStatus === "CLOSED" ? "closed" : "available";

                    return (
                      <CourtSlotCell
                        key={i}
                        status={slotStatus}
                        isClosed={slotStatus === "CLOSED"}
                        isHourSep={isHour}
                        isNowSlot={i === nowSlotIndex}
                        nowFrac={nowFrac}
                        startMinutes={totalMin}
                        isPast={slotIsPast}
                        isMine={slotFound?.isMine === true}
                        courtName={court.court.name}
                        customer={customer ? {
                          status: displayStatus,
                          time: `${slotKey(i)}–${toHHMM(totalMin + SLOT_MIN)}`,
                          selected: activePopup?.courtId === court.court.courtId && activePopup.startMinutes === totalMin,
                        } : undefined}
                        onClickAvailable={readOnly || gridHasError ? undefined : (e, name, min) =>
                          handleClickAvailable(e, court.court.courtId, name, min)
                        }
                      >
                        {showBookingDetails && slotFound?.displayStatus === "BOOKED" && (
                          <span
                            title={`${slotFound.startTime}–${slotFound.endTime}`}
                            className="font-sans text-[12px] font-medium text-ink-secondary"
                          >
                            Đã đặt
                          </span>
                        )}
                      </CourtSlotCell>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {customer && isLoading && (
          <div className={styles.loading} role="status" aria-busy="true">
            <strong>Đang tải lịch sân…</strong>
            <p>Bạn có thể chọn giờ sau khi lịch được tải.</p>
          </div>
        )}

        {/* Legend */}
        <div className={cn("flex flex-wrap items-center justify-end gap-5 border-t border-line px-5 py-3", customer && styles.customerLegend)}>
          {customer && <p id="court-grid-hint">Cuộn ngang để xem toàn bộ lịch</p>}
          {[
            {
              label: "Còn trống",
              style: { background: "#FFFFFF", border: "1px solid #B9C8D6" },
            },
            {
              label: "Đã đặt",
              style: { background: "#EDF2F6", border: "1px solid #DCE5ED" },
            },
            {
              label: customer ? "Đơn của bạn" : "Đặt của bạn",
              style: { background: "#087F5B", border: "1px solid #066649" },
            },
            {
              label: "Đóng / quá giờ",
              style: {
                backgroundImage:
                  "repeating-linear-gradient(-45deg,#DCE5ED 0px,#DCE5ED 1.5px,#EDF2F6 1.5px,#EDF2F6 8px)",
                border: "1px solid #DCE5ED",
              },
            },
          ].filter((item) => customer
            ? showOwnBookings || item.label !== "Đơn của bạn"
            : !readOnly || item.label !== "Đặt của bạn"
          ).map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 font-sans text-[12px] leading-[16px] text-ink-secondary"
            >
              <div
                className="h-3.5 w-5 shrink-0 rounded-[4px]"
                style={item.style}
                aria-hidden={customer ? true : undefined}
              />
              {item.label}
            </div>
          ))}
        </div>
      </div>

      {/* Popup */}
      {!readOnly && activePopup && (
        <SlotPopup
          customer={customer}
          state={activePopup}
          slots={selectedSlots}
          availabilityError={gridHasError}
          focusFallback={scrollContainerRef}
          selectedDuration={selectedDuration}
          onSelectDuration={setSelectedDuration}
          onReserve={handleReserve}
          onClose={() => setPopup(null)}
        />
      )}
    </>
  );
}
