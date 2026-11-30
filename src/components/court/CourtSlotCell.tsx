import { SlotDisplayStatus } from "@/types";
import { cn } from "@/utils";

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
  onClickAvailable,
}: CourtSlotCellProps) {
  return (
    <td
      style={{ contentVisibility: "auto", containIntrinsicSize: "72px 56px" }}
      className={cn(
        "w-[72px] min-w-[72px] h-14 p-[5px_3px] border-b border-b-gray-100 vertical-middle relative",
        isHourSep ? "border-r border-r-gray-300" : "border-r border-r-gray-200"
      )}
    >
      <div
        className={cn(
          "w-full h-full rounded-[5px] border border-transparent flex items-center justify-center relative overflow-hidden",
          isClosed
            ? "slot-closed"
            : isMine
            ? "slot-mine"
            : status === "BOOKED"
            ? "slot-booked"
            : status === "AVAILABLE"
            ? onClickAvailable ? "slot-available" : "bg-white border-gray-200"
            : "bg-white border-gray-200",
          !onClickAvailable && "cursor-default!"
        )}
        title={
          isPast
            ? "Đã qua"
            : isClosed
            ? "Đóng cửa"
            : isMine
            ? "Đặt của bạn"
            : status === "BOOKED"
            ? "Đã đặt"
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
