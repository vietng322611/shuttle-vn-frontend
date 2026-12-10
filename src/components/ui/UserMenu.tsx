"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { ChevronDown, History, LogOut, UserRound } from "lucide-react";

import styles from "@/components/layout/customer.module.css";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/utils";

interface UserMenuProps {
  avatarUrl?: string | null;
  displayName: string;
  pathname: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isLoggingOut: boolean;
  onLogout: () => void;
}

export function UserMenu({
  avatarUrl,
  displayName,
  pathname,
  open,
  onOpenChange,
  isLoggingOut,
  onLogout,
}: UserMenuProps) {
  const panelId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsidePress(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) onOpenChange(false);
    }

    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [open, onOpenChange]);

  function closeAndRestoreFocus() {
    onOpenChange(false);
    triggerRef.current?.focus();
  }

  const accountLinkClassName = cn(styles.control, styles.surfaceLink);

  return (
    <div
      className={styles.account}
      ref={menuRef}
      onBlur={(event) => {
        if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          onOpenChange(false);
        }
      }}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          event.stopPropagation();
          closeAndRestoreFocus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => onOpenChange(!open)}
        aria-label={`Tùy chọn tài khoản ${displayName}`}
        aria-expanded={open}
        aria-controls={panelId}
        data-current={pathname === "/profile" ? "" : undefined}
        className={cn(styles.control, styles.headerLink, styles.accountTrigger)}
      >
        <Avatar name={displayName} avatarUrl={avatarUrl} size={32} className={styles.accountAvatar} />
        <span className={styles.accountName}>{displayName}</span>
        <ChevronDown className={styles.accountChevron} size={16} aria-hidden />
      </button>

      <div id={panelId} className={styles.accountPanel} data-open={open ? "" : undefined}>
        <Link
          href="/profile"
          aria-current={pathname === "/profile" ? "page" : undefined}
          onNavigate={closeAndRestoreFocus}
          className={accountLinkClassName}
        >
          <UserRound size={18} aria-hidden />
          Hồ sơ cá nhân
        </Link>
        <Link
          href="/my-bookings"
          aria-current={pathname === "/my-bookings" ? "page" : undefined}
          onNavigate={closeAndRestoreFocus}
          className={accountLinkClassName}
        >
          <History size={18} aria-hidden />
          Lịch sử đặt sân
        </Link>
        <div className={styles.logoutRow}>
          <button
            type="button"
            disabled={isLoggingOut}
            onClick={onLogout}
            className={cn(accountLinkClassName, styles.logout)}
          >
            <LogOut size={18} aria-hidden />
            {isLoggingOut ? "Đang đăng xuất…" : "Đăng xuất"}
          </button>
        </div>
      </div>
    </div>
  );
}
