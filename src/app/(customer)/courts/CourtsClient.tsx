"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { CourtGrid } from "@/components/court/CourtGrid";
import customerStyles from "@/components/layout/customer.module.css";
import { Button } from "@/components/ui/Button";
import { CustomDatePicker } from "@/components/ui/CustomDatePicker";
import { cn, getTodayVN } from "@/utils";
import styles from "./courts.module.css";

export default function CourtsClient() {
  const [date, setDate] = useState("");

  useEffect(() => {
    setDate(getTodayVN());
  }, []);

  return (
    <>
      <section className={styles.hero} aria-labelledby="courts-hero-title">
        <Image
          src="/images/courts-hero.jpeg"
          alt=""
          fill
          unoptimized
          preload
          className={styles.heroImage}
        />
        <div className={cn(customerStyles.container, styles.heroContent)}>
          <div className={styles.heroCopy} data-ui-motion="entrance">
            <h1 id="courts-hero-title">Đặt Sân Cầu Lông</h1>
            <p>Chọn ngày, chọn sân và khung giờ phù hợp</p>
          </div>

          <div className={styles.dateControls}>
            <CustomDatePicker
              value={date}
              onChange={setDate}
              className={styles.datePicker}
              variant="customer"
              disabled={!date}
              monthLabelClassName={styles.monthLabel}
            />
            <Button
              type="button"
              variant="ghost"
              data-ui-motion="tab"
              className={cn(styles.today, "active:scale-100")}
              onClick={() => setDate(getTodayVN())}
            >
              Hôm nay
            </Button>
          </div>
        </div>
      </section>

      {date && (
        <div className={cn(customerStyles.container, styles.courtGrid)} data-ui-motion="entrance">
          <CourtGrid date={date} variant="customer" />
        </div>
      )}
    </>
  );
}
