import type { Metadata } from "next";
import { BookingHistoryList } from "@/components/booking/BookingHistoryList";

export const metadata: Metadata = { title: "Lịch sử đặt sân" };

export default function MyBookingsPage() {
  return <BookingHistoryList />;
}
