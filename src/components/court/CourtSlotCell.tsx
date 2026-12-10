import { SlotDisplayStatus } from "@/types";
import { cn } from "@/utils";
import styles from "./court-selection.module.css";

const CUSTOMER_SLOT_LABELS = {
  available: "Còn trống",
  booked: "Đã đặt",
  mine: "Đơn của bạn",
  closed: "Đóng cửa",
  past: "Đã qua giờ",
} as const;

type CustomerSlotStatus = keyof typeof CUSTOMER_SLOT_LABELS;

const SLOT_CONTENT_CLASS = "relative flex h-full w-full items-center justify-center overflow-hidden rounded-[6px] border border-transparent";

interface CourtSlotCellProps {
  status: SlotDisplayStatus;
  isClosed: boolean;
  isHourSep: boolean;
  isNowSlot: boolean;
  nowFrac: number;
  startMinutes: number;
  isPast?: boolean;
  isMine?: boolean;
  courtName: string;
  children?: React.ReactNode;
  customer?: { status: CustomerSlotStatus; time: string; selected: boolean };
  onClickAvailable?: (
    e: React.MouseEvent,
    courtName: string,
    startMin: number
  ) => void;
}

export function CourtSlotCell({
  status,
  isClosed,
  isHourSep,
  startMinutes,
  isPast = false,
  isMine = false,
  courtName,
  children,
  customer,
  onClickAvailable,
}: CourtSlotCellProps) {
  const cellClassName = cn(
    "relative h-14 w-[72px] min-w-[72px] border-b border-line p-[5px_3px] align-middle",
    isHourSep ? "border-r border-line-strong" : "border-r border-line",
  );

  if (customer) {
    const { status: displayStatus, time, selected } = customer;
    const statusLabel = CUSTOMER_SLOT_LABELS[displayStatus];
    const label = `${courtName}, ${time}: ${statusLabel}`;
    const available = displayStatus === "available" && onClickAvailable;
    const statusClass = {
      available: available ? "slot-available border-line bg-white" : "border-line bg-white",
      booked: "slot-booked",
      mine: "slot-mine text-white",
      closed: "slot-closed",
      past: "slot-closed",
    }[displayStatus];
    const contentClassName = cn(SLOT_CONTENT_CLASS, styles.customerSlot, statusClass, !available && "cursor-default!");

    return (
      <td className={cellClassName}>
        {available ? (
          <button
            type="button"
            className={contentClassName}
            data-slot-status={displayStatus}
            aria-label={label}
            aria-haspopup="dialog"
            aria-expanded={selected}
            onClick={(event) => available(event, courtName, startMinutes)}
            onFocus={(event) => {
              if (event.currentTarget.matches(":focus-visible")) {
                event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
              }
            }}
          />
        ) : (
          <span className={contentClassName} data-slot-status={displayStatus} title={label}>
            {displayStatus === "booked" ? (
              <span className="font-sans text-[12px] font-medium text-ink-secondary">{statusLabel}</span>
            ) : displayStatus === "mine" ? (
              <span className="font-sans text-[12px] font-medium">
                <span className="sr-only">Đơn </span>Của bạn
              </span>
            ) : <span className="sr-only">{statusLabel}</span>}
          </span>
        )}
      </td>
    );
  }

  return (
    <td
      style={{ contentVisibility: "auto", containIntrinsicSize: "72px 56px" }}
      className={cellClassName}
    >
      <div
        className={cn(
          SLOT_CONTENT_CLASS,
          isClosed
            ? "slot-closed"
            : isMine
            ? "slot-mine"
            : status === "BOOKED"
            ? "slot-booked"
            : status === "AVAILABLE"
            ? onClickAvailable
              ? "slot-available"
              : "border-line bg-white"
            : "slot-mine",
          !onClickAvailable && "cursor-default!"
        )}
        title={
          status === "BOOKED"
            ? "Đã đặt"
            : isPast
            ? "Đã qua"
            : isClosed
            ? "Đóng cửa"
            : status === "AVAILABLE"
            ? onClickAvailable ? "Còn trống – click để đặt" : "Còn trống"
            : "Không khả dụng"
        }
        onClick={
          !isClosed && status === "AVAILABLE" && onClickAvailable
            ? (e) => onClickAvailable(e, courtName, startMinutes)
            : undefined
        }
      >
        {children}
      </div>
    </td>
  );
}
