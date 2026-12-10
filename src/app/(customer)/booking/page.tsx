import type { Metadata } from "next";
import MemberBookingClient from "./member-booking-client";
import { Suspense } from "react";
import { BookingLoading } from "@/components/booking/BookingLoading";

export const metadata: Metadata = { title: "Xác nhận đặt sân" };

export default function BookingPage() {
  return (
    <Suspense fallback={<BookingLoading title="Xác nhận đặt sân" />}>
      <MemberBookingClient />
    </Suspense>
  );
}
