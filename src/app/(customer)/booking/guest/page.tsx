import type { Metadata } from "next";
import GuestBookingClient from "./guest-booking-client";
import { Suspense } from "react";
import { BookingLoading } from "@/components/booking/BookingLoading";

export const metadata: Metadata = { title: "Đặt sân không cần tài khoản" };

export default function GuestBookingPage() {
  return (
    <Suspense fallback={<BookingLoading title="Đặt sân nhanh" />}>
      <GuestBookingClient />
    </Suspense>
  );
}
