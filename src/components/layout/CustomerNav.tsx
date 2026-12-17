"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { ChatWidget } from "@/components/chatbot/ChatWidget";
import { BrandMark } from "@/components/ui/BrandMark";
import { LoginButton } from "@/components/ui/LoginButton";
import { UserMenu } from "@/components/ui/UserMenu";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/auth.store";
import { cn } from "@/utils";
import styles from "./customer.module.css";

const MOBILE_NAV_ID = "customer-mobile-navigation";

const NAV_LINKS = [
  { href: "/courts", label: "Đặt sân" },
  { href: "/my-bookings", label: "Lịch sử đặt sân", requiresAuth: true },
  { href: "/lookup", label: "Tra cứu đơn" },
];

export function CustomerNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { logout, isLoggingOut } = useAuth();
  const [panel, setPanel] = useState<"navigation" | "account" | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const menuTrigger = useRef<HTMLButtonElement>(null);

  const mobileOpen = panel === "navigation";
  const displayName = user?.fullName?.trim() || "Khách";
  const setAccountOpen = useCallback((open: boolean) => {
    setPanel((current) => open ? "account" : current === "account" ? null : current);
  }, []);

  useEffect(() => {
    setPanel(null);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;

    function closeOnOutsidePress(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) {
        setPanel(null);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [mobileOpen]);

  function closeMobileNavigation() {
    setPanel(null);
    menuTrigger.current?.focus();
  }

  function renderLinks(mobile: boolean) {
    return NAV_LINKS.filter((link) => !link.requiresAuth || user).map(({ href, label }) => {
      const current = pathname === href;
      const bookingStep = href === "/courts" && (pathname === "/booking" || pathname === "/booking/guest");

      return (
        <Link
          key={href}
          href={href}
          aria-current={current ? "page" : bookingStep ? "location" : undefined}
          className={cn(styles.control, mobile ? styles.surfaceLink : styles.headerLink)}
          onNavigate={mobile ? closeMobileNavigation : undefined}
        >
          {label}
        </Link>
      );
    });
  }

  return (
    <header
      ref={headerRef}
      className={styles.header}
      onBlur={(event) => {
        if (mobileOpen && !event.currentTarget.contains(event.relatedTarget)) setPanel(null);
      }}
      onKeyDown={(event) => {
        if (mobileOpen && event.key === "Escape") {
          event.stopPropagation();
          closeMobileNavigation();
        }
      }}
    >
      <div className={styles.headerRow}>
        <Link href="/courts" className={cn(styles.control, styles.brand)}>
          <BrandMark className={styles.brandMark} />
          ShuttleVN
        </Link>

        <nav aria-label="Điều hướng khách hàng" className={styles.desktopNav}>
          {renderLinks(false)}
        </nav>

        <div className={styles.headerActions}>
          <ChatWidget onOpen={() => setPanel(null)} />
          {user ? (
            <UserMenu
              avatarUrl={user.avatarUrl}
              displayName={displayName}
              pathname={pathname}
              open={panel === "account"}
              onOpenChange={setAccountOpen}
              isLoggingOut={isLoggingOut}
              onLogout={logout}
            />
          ) : (
            <LoginButton />
          )}
          <button
            ref={menuTrigger}
            type="button"
            onClick={() => setPanel(mobileOpen ? null : "navigation")}
            aria-label={mobileOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
            aria-expanded={mobileOpen}
            aria-controls={MOBILE_NAV_ID}
            className={cn(styles.control, styles.mobileToggle, styles.headerLink)}
          >
            {mobileOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      <nav
        id={MOBILE_NAV_ID}
        aria-label="Menu di động"
        className={styles.mobileNav}
        data-open={mobileOpen ? "" : undefined}
      >
        <div className={styles.container}>
          {renderLinks(true)}
        </div>
      </nav>
    </header>
  );
}
