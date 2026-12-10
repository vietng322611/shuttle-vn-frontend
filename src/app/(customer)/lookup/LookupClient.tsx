"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { BookingLookupForm } from "@/components/booking/BookingLookupForm";
import { BookingLookupResult } from "@/components/booking/BookingLookupResult";
import { HotlineLink } from "@/components/ui/HotlineLink";
import { useBookingLookup } from "@/hooks/useBooking";
import type { PublicBookingLookup } from "@/types";
import { cn, getErrorMessage, isNotFoundError } from "@/utils";
import styles from "@/components/booking/customer-booking.module.css";

type LookupResult =
  | { booking: PublicBookingLookup }
  | { notFound: true }
  | { error: string };

export default function LookupClient() {
  const [result, setResult] = useState<LookupResult | null>(null);
  const requestInFlight = useRef(false);
  const lookup = useBookingLookup();

  function handleSubmit(code: string, contact: string) {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setResult(null);
    lookup.mutate(
      { code, contact },
      {
        onSuccess: (booking) => {
          setResult({ booking });
        },
        onError: (error) => {
          setResult(isNotFoundError(error) ? { notFound: true } : { error: getErrorMessage(error) });
        },
        onSettled: () => { requestInFlight.current = false; },
      }
    );
  }

  return (
    <div className={styles.lookup}>
      <header className={styles.pageHeader}>
        <div>
          <h1>Tra cứu đơn đặt sân</h1>
          <p>Nhập mã bạn nhận được sau khi gửi yêu cầu đặt sân.</p>
        </div>
      </header>

      <BookingLookupForm onSubmit={handleSubmit} pending={lookup.isPending} />

      {lookup.isPending && (
        <p role="status" className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-secondary">
          Đang tra cứu đơn đặt sân…
          <span aria-hidden="true" className="h-2 w-12 animate-pulse rounded bg-surface-soft" />
        </p>
      )}
      {result && "error" in result && (
        <div role="alert" className={cn(styles.surface, "mt-4 space-y-1 p-4 text-sm")} data-ui-motion="notice">
          <h2 className="text-base font-semibold text-status-danger">Không thể tra cứu lúc này</h2>
          <p className="text-ink-secondary">{result.error}</p>
          <p className="text-ink-secondary">Bạn có thể giữ nguyên thông tin và chọn Tra cứu đơn để thử lại.</p>
        </div>
      )}
      {result && "notFound" in result && <BookingLookupResult booking={null} />}
      {result && "booking" in result && <BookingLookupResult booking={result.booking} />}

      <div className="mt-3 flex flex-wrap justify-between gap-x-4 text-sm">
        <Link href="/courts" className={cn(styles.textLink, "group relative")}>
          Về lịch sân
          <ArrowRight
            aria-hidden="true"
            className="pointer-events-none absolute start-full top-1/2 ms-0.5 size-3 -translate-y-1/2 opacity-0 transition-[opacity,translate] duration-(--motion-feedback) ease-(--motion-standard) group-hover:translate-x-0.5 group-hover:opacity-100 group-focus-visible:opacity-100"
          />
        </Link>
        <HotlineLink className={styles.textLink} />
      </div>
    </div>
  );
}
