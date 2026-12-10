"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CircleAlert, CircleCheck } from "lucide-react";
import { isAxiosError } from "axios";
import { format, isValid, parseISO } from "date-fns";
import { vi } from "date-fns/locale";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useCreateBooking, useCreateGuestBooking, usePricePreview } from "@/hooks/useBooking";
import { useCourt } from "@/hooks/useCourt";
import { authService } from "@/services";
import type { ApiResponse, PricePreviewDto } from "@/types";
import { formatCurrency, getApiFieldErrors, getErrorMessage } from "@/utils";
import styles from "./reservation.module.css";

type Selection = { courtId: number; date: string; startTime: string; endTime: string };
type Quote = PricePreviewDto & { totalCost: number; quoteFingerprint: string };
type Field = "fullname" | "phone" | "email" | "verificationcode";
type BookingPayload = Selection & { totalCost: number; quoteFingerprint: string };
type GuestBookingPayload = BookingPayload & {
  fullName: string;
  phone: string;
  email: string;
  verificationCode: string;
};
type BookingAttempt =
  | { guest: true; idempotencyKey: string; payload: GuestBookingPayload }
  | { guest: false; idempotencyKey: string; payload: BookingPayload };

const fieldNames: Field[] = ["fullname", "phone", "email", "verificationcode"];
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^(?:[01]\d|2[0-3]):(?:00|30)(?::00(?:\.0{1,7})?)?$/;

function minuteOfDay(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return hour * 60 + minute;
}

function isQuote(quote: PricePreviewDto | null | undefined): quote is Quote {
  return typeof quote?.totalCost === "number" && Number.isFinite(quote.totalCost) &&
    quote.totalCost >= 0 && typeof quote.quoteFingerprint === "string" &&
    quote.quoteFingerprint.trim().length > 0;
}

export function ReservationForm({ guest = false }: { guest?: boolean }) {
  const params = useSearchParams();
  const selection = {
    courtId: Number(params.get("courtId")),
    date: params.get("date") ?? "",
    startTime: params.get("startTime") ?? "",
    endTime: params.get("endTime") ?? "",
  };
  const { courtId, date, startTime, endTime } = selection;
  if (!Number.isInteger(courtId) || courtId <= 0 || courtId > 2147483647 ||
    !datePattern.test(date) || date.startsWith("0000") || !isValid(parseISO(date)) ||
    !timePattern.test(startTime) || !timePattern.test(endTime) ||
    minuteOfDay(endTime) <= minuteOfDay(startTime)) {
    return (
      <div className={styles.page}>
        <section className={styles.result} data-ui-motion="notice">
          <CircleAlert className={styles.invalidIcon} size={24} aria-hidden="true" />
          <h1 className={styles.title}>Thông tin đặt sân không hợp lệ</h1>
          <p>Hãy quay lại lịch sân và chọn sân, ngày chơi và khung giờ.</p>
          <Link href="/courts" data-ui-button="" className={buttonVariants({ variant: "outline" })}>
            Quay lại chọn sân
          </Link>
        </section>
      </div>
    );
  }
  return <Reservation key={JSON.stringify(selection)} selection={selection} guest={guest} />;
}

function Reservation({ selection, guest }: { selection: Selection; guest: boolean }) {
  const { courtId, date, startTime, endTime } = selection;
  const court = useCourt(courtId);
  const quoteQuery = usePricePreview(selection);
  const createMember = useCreateBooking();
  const createGuest = useCreateGuestBooking();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [codeRequested, setCodeRequested] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [codePending, setCodePending] = useState(false);
  const [codeError, setCodeError] = useState("");
  const [fields, setFields] = useState<Partial<Record<Field, string>>>({});
  const [replacement, setReplacement] = useState<{ quote: Quote; previousCost: number } | null>(null);
  const [error, setError] = useState("");
  const [uncertain, setUncertain] = useState(false);
  const [successCode, setSuccessCode] = useState("");
  const attempt = useRef<BookingAttempt | null>(null);
  const submitting = useRef(false);
  const requestingCode = useRef(false);
  const emailRevision = useRef(0);
  const form = useRef<HTMLFormElement>(null);
  const successHeading = useRef<HTMLHeadingElement>(null);

  const preview = isQuote(quoteQuery.data) ? quoteQuery.data : undefined;
  const quote = replacement?.quote ?? preview;
  const quoteUnavailable = !replacement && (quoteQuery.isError || (!preview && !quoteQuery.isFetching));
  const pending = createMember.isPending || createGuest.isPending;
  const locked = pending || uncertain;
  const hasAttempt = uncertain && !!attempt.current;
  const canSubmit = !pending && (hasAttempt || (!!quote && !quoteUnavailable &&
    (!guest || (!!name.trim() && !!phone.trim() && !!email && !!verificationCode.trim() && codeRequested))));
  const title = guest ? "Đặt sân nhanh" : "Xác nhận đặt sân";

  useEffect(() => {
    if (successCode) successHeading.current?.focus();
  }, [successCode]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown(current => Math.max(0, current - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  function clearField(field: Field) {
    setFields(current => ({ ...current, [field]: undefined }));
  }

  function updateEmail(value: string) {
    emailRevision.current++;
    setEmail(value);
    setCodeRequested(false);
    setResendCooldown(0);
    setCodeError("");
    setVerificationCode("");
    setFields(current => ({ ...current, email: undefined, verificationcode: undefined }));
  }

  async function requestCode() {
    const input = form.current?.elements.namedItem("email");
    if (!email || resendCooldown > 0 || requestingCode.current || submitting.current || uncertain ||
      !(input instanceof HTMLInputElement) || !input.reportValidity()) return;

    const revision = emailRevision.current;
    requestingCode.current = true;
    setCodePending(true);
    setCodeError("");
    clearField("email");
    try {
      await authService.sendVerificationCode({ email, type: "QuickBooking" });
      if (emailRevision.current === revision) {
        setCodeRequested(true);
        setResendCooldown(60);
        clearField("verificationcode");
      }
    } catch (cause) {
      if (emailRevision.current === revision) {
        const emailError = getApiFieldErrors(cause).email;
        if (emailError) setFields(current => ({ ...current, email: emailError }));
        setCodeError(getErrorMessage(cause));
      }
    } finally {
      requestingCode.current = false;
      setCodePending(false);
    }
  }

  async function submit(acceptedQuote?: Quote) {
    if (!canSubmit || submitting.current) return;
    if (!attempt.current && !acceptedQuote) return;
    submitting.current = true;
    setError("");
    setFields({});
    if (!attempt.current && acceptedQuote) {
      const basePayload: BookingPayload = {
        ...selection,
        totalCost: acceptedQuote.totalCost,
        quoteFingerprint: acceptedQuote.quoteFingerprint,
      };
      attempt.current = guest
        ? {
            guest: true,
            idempotencyKey: crypto.randomUUID(),
            payload: { ...basePayload, fullName: name, phone, email, verificationCode },
          }
        : {
            guest: false,
            idempotencyKey: crypto.randomUUID(),
            payload: basePayload,
          };
    }
    const currentAttempt = attempt.current!;
    try {
      const booking = currentAttempt.guest
        ? await createGuest.mutateAsync({
            payload: currentAttempt.payload,
            idempotencyKey: currentAttempt.idempotencyKey,
          })
        : await createMember.mutateAsync({
            payload: currentAttempt.payload,
            idempotencyKey: currentAttempt.idempotencyKey,
          });
      setSuccessCode(booking.bookingCode);
      setReplacement(null);
      setUncertain(false);
      attempt.current = null;
    } catch (cause) {
      const response = isAxiosError<ApiResponse<PricePreviewDto>>(cause) ? cause.response : undefined;
      const nextQuote = response?.data?.data;
      if (response?.status === 409 && isQuote(nextQuote)) {
        attempt.current = null;
        setUncertain(false);
        setReplacement({ quote: nextQuote, previousCost: currentAttempt.payload.totalCost });
        return;
      }
      const retrySame = !isAxiosError(cause) || !response || response.status >= 500;
      setUncertain(retrySame);
      if (!retrySame) {
        attempt.current = null;
      }
      if (retrySame) {
        setError("Chưa xác định được kết quả đặt sân. Chọn Thử lại để gửi lại cùng yêu cầu.");
        return;
      }
      const apiFields = guest ? getApiFieldErrors(cause) : {};
      setFields(apiFields);
      const hasContactErrors = fieldNames.some(field => apiFields[field]);
      setError(hasContactErrors ? "Kiểm tra các trường được đánh dấu rồi thử lại." : getErrorMessage(cause));
    } finally {
      submitting.current = false;
    }
  }

  if (successCode) {
    return (
      <div className={styles.page}>
        <section className={styles.result} data-ui-motion="entrance">
          <CircleCheck className={styles.successIcon} size={24} aria-hidden="true" />
          <h1 ref={successHeading} tabIndex={-1} className={styles.title}>Đã gửi yêu cầu đặt sân</h1>
          <dl className={styles.bookingCode}>
            <dt>Mã đặt sân</dt>
            <dd>{successCode}</dd>
          </dl>
          <p>{guest ? "Lưu mã để tra cứu thông tin đặt sân." : "Theo dõi thông tin đặt sân trong lịch sử của bạn."}</p>
          <Link href={guest ? "/lookup" : "/my-bookings"} data-ui-button="" className={buttonVariants()}>
            {guest ? "Tra cứu đặt sân" : "Xem lịch sử đặt sân"}
          </Link>
        </section>
      </div>
    );
  }

  const priceDifference = replacement ? replacement.quote.totalCost - replacement.previousCost : 0;
  const actions = (
    <div className={styles.actions}>
      {replacement && (
        <div className={styles.notice} data-tone="warning" data-ui-motion="notice" role="alert">
          <strong>Báo giá vừa thay đổi</strong>
          <p>
            Giá trước đó {formatCurrency(replacement.previousCost)}. Giá mới{" "}
            <strong>{formatCurrency(replacement.quote.totalCost)}</strong>
            {priceDifference !== 0 && (
              <> ({priceDifference > 0 ? "tăng" : "giảm"} {formatCurrency(Math.abs(priceDifference))})</>
            )}.
          </p>
          <p>Hãy xác nhận giá mới để tiếp tục.</p>
        </div>
      )}
      {error && (
        <p className={styles.notice} data-tone="danger" data-ui-motion="notice" role="alert">{error}</p>
      )}
      <Button
        type={replacement && !uncertain ? "button" : "submit"}
        fullWidth
        loading={pending}
        disabled={!canSubmit}
        onClick={replacement && !uncertain ? () => {
          if (form.current?.reportValidity()) void submit(replacement.quote);
        } : undefined}
      >
        {pending ? "Đang gửi yêu cầu…" : uncertain ? "Thử lại" : replacement ? "Xác nhận giá mới" : "Xác nhận đặt sân"}
      </Button>
      <span className="sr-only" role="status">{pending ? "Đang gửi yêu cầu đặt sân…" : ""}</span>
    </div>
  );
  const courtDetails = (
    <CourtDetails
      selection={selection}
      name={court.data?.name}
      description={court.data?.description}
      loading={court.isLoading}
    />
  );
  const priceDetails = (
    <div className={styles.price}>
      <dl>
        {quote && !quoteUnavailable && quote.segments?.map(segment =>
          segment.segmentStartTime && segment.segmentEndTime && typeof segment.pricePerHour === "number" && (
            <div className={styles.rate} key={segment.segmentNo ?? segment.segmentStartTime}>
              <dt>{segment.segmentStartTime.slice(0, 5)} – {segment.segmentEndTime.slice(0, 5)}</dt>
              <dd>{formatCurrency(segment.pricePerHour)}/giờ</dd>
            </div>
          )
        )}
        <div className={styles.total}>
          <dt>{replacement ? "Tổng tiền mới" : "Tổng tiền"}</dt>
          <dd data-quote-total data-quote-ready={quote && !quoteUnavailable ? "" : undefined}>
            {quote && !quoteUnavailable ? formatCurrency(quote.totalCost) : "—"}
          </dd>
        </div>
      </dl>
      <div role="status" className={styles.quoteStatus}>
        {!quote && quoteQuery.isFetching ? "Đang tải báo giá…" : ""}
      </div>
      {quoteUnavailable && (
        <div className={styles.quoteFailure}>
          <p className={styles.notice} data-tone="danger" data-ui-motion="notice" role="alert">
            {quoteQuery.isError ? getErrorMessage(quoteQuery.error) : "Chưa nhận được báo giá hợp lệ."}
          </p>
          <Button type="button" variant="outline" onClick={() => void quoteQuery.refetch()} loading={quoteQuery.isFetching}>
            {quoteQuery.isFetching ? "Đang tải báo giá…" : "Thử lại báo giá"}
          </Button>
        </div>
      )}
    </div>
  );

  return (
    <div className={styles.page}>
      <header className={styles.intro}>
        <div>
          <h1 className={styles.title} id="booking-title">{title}</h1>
          <p>{guest ? "Xác minh email để gửi yêu cầu đặt sân." : "Kiểm tra thông tin sân và báo giá trước khi xác nhận."}</p>
        </div>
        <Link href="/courts" className={styles.backLink}>
          <ArrowLeft size={18} aria-hidden="true" /> Quay lại chọn sân
        </Link>
      </header>

      <form
        ref={form}
        aria-labelledby="booking-title"
        className={styles.layout}
        onSubmit={event => {
          event.preventDefault();
          if (uncertain && attempt.current) {
            void submit();
            return;
          }
          if (quote && !replacement) void submit(quote);
        }}
      >
        {guest ? (
          <>
            <section className={`${styles.panel} ${styles.guestSummary}`} data-ui-motion="entrance" aria-labelledby="booking-summary">
              <h2 id="booking-summary">Thông tin đặt sân</h2>
              {courtDetails}
              {priceDetails}
            </section>
            <section className={`${styles.panel} ${styles.contact}`} data-ui-motion="entrance" aria-labelledby="booking-contact">
              <h2 id="booking-contact">Thông tin liên hệ</h2>
              <div className={styles.fields}>
                <GuestField
                  field="fullname" label="Họ và tên" autoComplete="name" value={name}
                  error={fields.fullname} readOnly={locked}
                  onChange={event => { setName(event.target.value); clearField("fullname"); }}
                />
                <GuestField
                  field="phone" label="Số điện thoại" type="tel" autoComplete="tel" value={phone}
                  error={fields.phone} readOnly={locked}
                  onChange={event => { setPhone(event.target.value); clearField("phone"); }}
                />
                <GuestField
                  field="email" label="Email" type="email" autoComplete="email" autoCapitalize="none"
                  value={email} error={fields.email} readOnly={locked}
                  onChange={event => updateEmail(event.target.value)}
                />
                <div className={styles.verification}>
                  <div className={styles.codeRow}>
                    <GuestField
                      field="verificationcode" label="Mã xác minh email" type="text"
                      inputMode="numeric" autoComplete="one-time-code" spellCheck={false}
                      value={verificationCode} error={fields.verificationcode}
                      disabled={!codeRequested} readOnly={locked} hint="booking-code-hint"
                      onChange={event => { setVerificationCode(event.target.value); clearField("verificationcode"); }}
                    />
                    <Button
                      type="button" variant="outline" loading={codePending}
                      disabled={!email || resendCooldown > 0 || locked}
                      onClick={() => void requestCode()}
                    >
                      {codePending
                        ? "Đang gửi mã…"
                        : codeRequested
                          ? resendCooldown > 0 ? `Gửi lại (${resendCooldown}s)` : "Gửi lại mã"
                          : "Gửi mã"}
                    </Button>
                  </div>
                  <p className={styles.hint} id="booking-code-hint" role="status" data-code-sent={codeRequested && !codePending ? "" : undefined}>
                    {codePending ? "Đang gửi mã xác minh…" : codeRequested ? "Mã đã được gửi. Kiểm tra hộp thư và nhập mã để tiếp tục." : "Mã xác minh sẽ được gửi đến email bạn nhập."}
                  </p>
                  {codeError && <p className={styles.notice} data-tone="danger" data-ui-motion="notice" role="alert">{codeError}</p>}
                </div>
              </div>
              {actions}
            </section>
          </>
        ) : (
          <>
            <section className={styles.panel} data-ui-motion="entrance" aria-labelledby="booking-summary">
              <h2 id="booking-summary">Thông tin sân đã chọn</h2>
              {courtDetails}
            </section>
            <section className={styles.panel} data-ui-motion="entrance" aria-labelledby="booking-pricing">
              <h2 id="booking-pricing">Chi tiết báo giá</h2>
              {priceDetails}
              {actions}
            </section>
          </>
        )}
      </form>
    </div>
  );
}

function CourtDetails({ selection, name, description, loading }: {
  selection: Selection;
  name?: string | null;
  description?: string | null;
  loading: boolean;
}) {
  const { date, startTime, endTime } = selection;
  return (
    <>
      <div className={styles.courtName} data-court-ready={name?.trim() ? "" : undefined}>
        <p>{name?.trim() || (loading ? "Đang tải tên sân…" : "Tên sân chưa hiển thị")}</p>
        {description?.trim() && <p className={styles.courtDescription}>{description}</p>}
      </div>
      <dl className={styles.details}>
        <div>
          <dt>Ngày chơi</dt>
          <dd><time dateTime={date}>{format(parseISO(date), "EEEE, dd/MM/yyyy", { locale: vi })}</time></dd>
        </div>
        <div>
          <dt>Khung giờ</dt>
          <dd><time>{startTime.slice(0, 5)}</time> – <time>{endTime.slice(0, 5)}</time></dd>
        </div>
        <div>
          <dt>Thời lượng</dt>
          <dd>{minuteOfDay(endTime) - minuteOfDay(startTime)} phút</dd>
        </div>
      </dl>
    </>
  );
}

function GuestField({ field, label, error, hint, ...props }: React.ComponentPropsWithoutRef<typeof Input> & {
  field: Field;
  label: string;
  hint?: string;
}) {
  const id = `booking-${field}`;
  const errorId = `${id}-error`;
  const description = [hint, error && errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label} <span className={styles.required} aria-hidden="true">*</span></label>
      <Input
        {...props}
        className={error ? styles.invalidInput : undefined}
        id={id}
        name={field}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={description}
      />
      {error && <p className={styles.fieldError} id={errorId}>{error}</p>}
    </div>
  );
}
