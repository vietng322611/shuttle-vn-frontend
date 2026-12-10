"use client";

import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ModalDialog } from "@/components/ui/ModalDialog";
import styles from "./customer-booking.module.css";

interface CustomerBookingDialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  busy?: boolean;
  initialFocus?: string;
  restoreFocus?: () => void;
}

export function CustomerBookingDialog({
  title, onClose, children, busy = false, initialFocus = "[data-dialog-close]", restoreFocus,
}: CustomerBookingDialogProps) {
  const titleId = useId();

  return (
    <ModalDialog
      titleId={titleId}
      motion="dialog"
      className={styles.overlay}
      onClose={onClose}
      preventClose={busy}
      initialFocus={initialFocus}
      restoreFocus={restoreFocus}
    >
      <div className={styles.panel}>
        <header className={styles.panelHeader}>
          <h2 id={titleId}>{title}</h2>
          <Button
            type="button" variant="ghost" className="w-11 p-0" aria-label="Đóng"
            data-dialog-close="" onClick={onClose} disabled={busy}
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">close</span>
          </Button>
        </header>
        <div className={styles.panelBody}>{children}</div>
      </div>
    </ModalDialog>
  );
}
