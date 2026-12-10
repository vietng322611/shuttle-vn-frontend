"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/Avatar";
import { BrandMark } from "@/components/ui/BrandMark";
import { useAuth } from "@/hooks/useAuth";
import { useAuthStore } from "@/stores/auth.store";
import type { UserRole } from "@/types";
import { cn } from "@/utils";

interface NavLink {
  href: string;
  label: string;
  icon: string;
  roles: readonly UserRole[];
}

interface NavGroup {
  label: string;
  links: readonly NavLink[];
}

const ADMIN_ONLY: readonly UserRole[] = ["Admin"];
const STAFF: readonly UserRole[] = ["Admin", "Employee"];

const NAV_GROUPS: readonly NavGroup[] = [
  {
    label: "TỔNG QUAN",
    links: [
      { href: "/dashboard", label: "Bảng điều khiển", icon: "space_dashboard", roles: ADMIN_ONLY },
      { href: "/statistics", label: "Báo cáo & Thống kê", icon: "monitoring", roles: ADMIN_ONLY },
    ],
  },
  {
    label: "VẬN HÀNH",
    links: [
      { href: "/schedule", label: "Lịch sân", icon: "calendar_month", roles: STAFF },
      { href: "/booking-requests", label: "Yêu cầu đặt sân", icon: "inbox", roles: STAFF },
      { href: "/payments", label: "Thanh toán", icon: "payments", roles: STAFF },
      { href: "/manage-courts", label: "Quản lý sân", icon: "sports_tennis", roles: ADMIN_ONLY },
    ],
  },
  {
    label: "QUẢN TRỊ",
    links: [
      { href: "/customers", label: "Khách hàng", icon: "group", roles: STAFF },
      { href: "/employees", label: "Nhân viên", icon: "badge", roles: ADMIN_ONLY },
      { href: "/all-bookings", label: "Đặt sân toàn hệ thống", icon: "event_note", roles: ADMIN_ONLY },
      { href: "/audits", label: "Nhật ký hoạt động", icon: "history", roles: ADMIN_ONLY },
    ],
  },
];

export function getAdminPageLabel(pathname: string): string {
  if (pathname === "/account" || pathname.startsWith("/account/")) {
    return "Hồ sơ cá nhân";
  }
  return NAV_GROUPS.flatMap((group) => group.links).find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`)
  )?.label ?? "Không gian quản trị";
}

interface AdminSidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

const iconButtonClass =
  "inline-flex size-(--admin-control-min-size) shrink-0 items-center justify-center rounded-(--admin-radius-control) text-(--admin-ink-secondary) transition-colors hover:bg-(--admin-subtle) hover:text-(--admin-ink) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand-primary)";

const accountActionClass =
  "flex min-h-(--admin-control-min-size) w-full items-center gap-2.5 rounded-(--admin-radius-control) px-3 text-left text-[length:var(--admin-label-size)] leading-(--admin-label-leading) transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2";

export function AdminSidebar({ isOpen, isCollapsed, onClose, onToggleCollapse }: AdminSidebarProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const role = user?.role;
  const { logout, isLoggingOut } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [tooltip, setTooltip] = useState<{ label: string; left: number; top: number; owner: HTMLElement } | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const accountTriggerRef = useRef<HTMLButtonElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const displayName = user?.fullName?.trim() || "ShuttleVN Admin";
  const subtitle = user?.email || (role === "Employee" ? "Nhân viên" : "Quản trị viên");
  const collapseLabel = isCollapsed ? "Mở rộng thanh bên" : "Thu gọn thanh bên";
  const accountLabel = `Tùy chọn tài khoản · ${displayName}`;

  useEffect(() => {
    setUserMenuOpen(false);
    setTooltip(null);
  }, [pathname, isCollapsed, isOpen]);

  useEffect(() => {
    if (isOpen) closeButtonRef.current?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handleOutside = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [userMenuOpen]);

  useEffect(() => {
    if (!tooltip) return;
    const dismissTooltip = (event: KeyboardEvent) => {
      if (event.key === "Escape") setTooltip(null);
    };
    const dismissOnResize = () => setTooltip(null);
    document.addEventListener("keydown", dismissTooltip);
    window.addEventListener("resize", dismissOnResize);
    return () => {
      document.removeEventListener("keydown", dismissTooltip);
      window.removeEventListener("resize", dismissOnResize);
    };
  }, [tooltip]);

  function handleSidebarKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      if (userMenuOpen) {
        event.preventDefault();
        event.stopPropagation();
        setUserMenuOpen(false);
        accountTriggerRef.current?.focus();
      } else if (isOpen) {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
      return;
    }
    if (!isOpen || event.key !== "Tab") return;

    const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not(:disabled)")]
      .filter((element) => element.tabIndex >= 0 && element.getClientRects().length);
    const edge = event.shiftKey ? focusable[0] : focusable.at(-1);
    if (event.target === edge) {
      event.preventDefault();
      const next = event.shiftKey ? focusable.at(-1) : focusable[0];
      next?.focus();
    }
  }

  function showTooltip(element: HTMLElement, label: string) {
    if (!isCollapsed || isOpen) return;
    const rect = element.getBoundingClientRect();
    setTooltip({ label, left: rect.right, top: rect.top + rect.height / 2, owner: element });
  }

  function handleTooltipPointerLeave(event: ReactPointerEvent<HTMLElement>) {
    const next = event.relatedTarget;
    const enteringTooltip = next instanceof Node && tooltipRef.current?.contains(next);
    if (event.currentTarget !== document.activeElement && !enteringTooltip) {
      setTooltip(null);
    }
  }

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    links: group.links.filter((link) => role !== undefined && link.roles.includes(role)),
  })).filter((group) => group.links.length > 0);

  return (
    <>
      <div
        aria-hidden="true"
        data-admin-motion="drawer-backdrop"
        data-open={isOpen || undefined}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-(--admin-ink)/40 lg:hidden"
      />

      <div
        id="admin-sidebar"
        role={isOpen ? "dialog" : "complementary"}
        aria-modal={isOpen || undefined}
        aria-label="Thanh điều hướng quản trị"
        onKeyDown={handleSidebarKeyDown}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && event.propertyName === "width" && tooltip) {
            showTooltip(tooltip.owner, tooltip.label);
          }
        }}
        className={cn(
          "fixed inset-y-0 left-0 z-50 h-dvh w-[min(290px,100%)] shrink-0 flex-col bg-(--admin-canvas) px-5 pt-5 pb-4 text-(--admin-ink) lg:sticky lg:top-0 lg:self-start",
          isOpen ? "flex shadow-(--admin-shadow-popover)" : "hidden lg:flex",
          isCollapsed ? "lg:w-(--admin-sidebar-collapsed-width) lg:px-3" : "lg:w-(--admin-sidebar-width)"
        )}
      >
        <div className={cn("mb-5 flex items-center justify-between gap-2 border-b border-(--admin-line) pb-4", isCollapsed && "lg:flex-col")}>
          <Link
            href={role === "Employee" ? "/schedule" : "/dashboard"}
            onClick={onClose}
            className={cn("flex min-h-(--admin-control-min-size) min-w-0 items-center gap-2.5 rounded-(--admin-radius-control) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand-primary)", isCollapsed && "lg:w-(--admin-control-min-size) lg:justify-center")}
            aria-label={role === "Employee" ? "ShuttleVN - Lịch sân" : "ShuttleVN Admin - Bảng điều khiển"}
          >
            <BrandMark />
            <span className={cn("truncate font-display text-[18px] leading-6 font-semibold", isCollapsed && "lg:sr-only")}>
              ShuttleVN
            </span>
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng menu điều hướng"
            className={cn(iconButtonClass, "lg:hidden")}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </button>
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapseLabel}
            title={collapseLabel}
            aria-expanded={!isCollapsed}
            aria-controls="admin-navigation"
            className={cn(iconButtonClass, "hidden lg:inline-flex")}
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {isCollapsed ? "left_panel_open" : "left_panel_close"}
            </span>
          </button>
        </div>

        <nav
          id="admin-navigation"
          aria-label="Điều hướng quản trị"
          onScroll={(event) => {
            if (!tooltip) return;
            const focusedLink = document.activeElement;
            if (focusedLink instanceof HTMLAnchorElement && event.currentTarget.contains(focusedLink)) {
              showTooltip(focusedLink, focusedLink.getAttribute("aria-label") ?? tooltip.label);
            } else {
              setTooltip(null);
            }
          }}
          className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain"
        >
          {visibleGroups.map((group) => (
            <div key={group.label}>
              <p className={cn("mb-2 px-2 text-[length:var(--admin-caption-size)] leading-(--admin-metadata-leading) font-semibold text-(--admin-ink-muted)", isCollapsed && "lg:sr-only")}>
                {group.label}
              </p>
              <div className="space-y-1">
                {group.links.map((link) => {
                  const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-label={link.label}
                      onClick={onClose}
                      onFocus={(event) => showTooltip(event.currentTarget, link.label)}
                      onBlur={() => setTooltip(null)}
                      onPointerEnter={(event) => showTooltip(event.currentTarget, link.label)}
                      onPointerLeave={handleTooltipPointerLeave}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "flex min-h-(--admin-control-min-size) items-center gap-2.5 rounded-(--admin-radius-nav) border px-3 text-[length:var(--admin-label-size)] leading-(--admin-label-leading) transition-colors active:bg-(--color-brand-subtle) active:text-(--color-brand-active) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--color-brand-primary)",
                        isCollapsed && "lg:justify-center lg:px-0",
                        isActive
                          ? "border-(--admin-line) bg-(--admin-panel) font-semibold text-(--color-brand-strong) shadow-(--admin-shadow-card)"
                          : "border-transparent text-(--admin-ink-secondary) hover:bg-(--admin-subtle) hover:text-(--admin-ink)"
                      )}
                    >
                      <span className="material-symbols-outlined shrink-0 text-[18px]" aria-hidden="true">{link.icon}</span>
                      <span className={cn("truncate", isCollapsed && "lg:sr-only")}>{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {tooltip && (
          <div
            ref={tooltipRef}
            aria-hidden="true"
            onPointerLeave={() => setTooltip(null)}
            style={{ left: tooltip.left, top: tooltip.top }}
            className="fixed z-50 hidden -translate-y-1/2 pl-2 lg:block"
          >
            <div className="rounded-(--admin-radius-control) bg-(--admin-ink) px-2.5 py-1.5 text-[length:var(--admin-caption-size)] leading-(--admin-caption-leading) whitespace-nowrap text-white shadow-(--admin-shadow-card)">
              {tooltip.label}
            </div>
          </div>
        )}

        <div
          ref={accountRef}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setUserMenuOpen(false);
          }}
          className="relative mt-4"
        >
          <button
            ref={accountTriggerRef}
            type="button"
            data-admin-motion="account"
            onClick={() => {
              setTooltip(null);
              setUserMenuOpen((open) => !open);
            }}
            onFocus={(event) => {
              if (!userMenuOpen) showTooltip(event.currentTarget, accountLabel);
            }}
            onBlur={() => setTooltip(null)}
            onPointerEnter={(event) => {
              if (!userMenuOpen) showTooltip(event.currentTarget, accountLabel);
            }}
            onPointerLeave={handleTooltipPointerLeave}
            aria-expanded={userMenuOpen}
            aria-controls={userMenuOpen ? "admin-account-actions" : undefined}
            aria-label={accountLabel}
            className={cn(
              "flex min-h-(--admin-control-min-size) w-full items-center gap-2.5 rounded-(--admin-radius-nav) border border-(--admin-line) bg-(--admin-panel) p-2.5 text-left shadow-(--admin-shadow-card) transition-colors hover:bg-(--admin-subtle) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand-primary)",
              isCollapsed && "lg:justify-center lg:p-2"
            )}
          >
            <Avatar
              name={displayName}
              avatarUrl={user?.avatarUrl}
              size={36}
              className="size-9 bg-(--color-brand-subtle) text-sm font-semibold text-(--color-brand-strong)"
            />
            <span className={cn("min-w-0 flex-1", isCollapsed && "lg:sr-only")}>
              <span className="block truncate text-[length:var(--admin-label-size)] leading-(--admin-label-leading) font-semibold">{displayName}</span>
              <span className="block truncate text-[length:var(--admin-caption-size)] leading-(--admin-metadata-leading) text-(--admin-ink-secondary)">{subtitle}</span>
            </span>
            <span className={cn("shrink-0 leading-none text-(--admin-ink-muted)", isCollapsed && "lg:hidden")} aria-hidden="true">
              <span className="material-symbols-outlined text-[18px]">more_vert</span>
            </span>
          </button>

          <div
            id="admin-account-actions"
            data-open={userMenuOpen || undefined}
            aria-hidden={!userMenuOpen || undefined}
            className={cn(
              "absolute inset-x-0 bottom-full z-40 mb-2 rounded-(--admin-radius-card) border border-(--admin-line) bg-(--admin-panel) p-1.5 shadow-(--admin-shadow-popover)",
              isCollapsed && "lg:right-auto lg:bottom-0 lg:left-full lg:mb-0 lg:ml-2 lg:w-[230px]"
            )}
          >
            <Link
              href="/account"
              onClick={() => {
                setUserMenuOpen(false);
                onClose();
              }}
              className={cn(accountActionClass, "hover:bg-(--admin-subtle) focus-visible:outline-(--color-brand-primary)")}
            >
              <span className="material-symbols-outlined text-[18px] text-(--admin-ink-secondary)" aria-hidden="true">person</span>
              Hồ sơ cá nhân
            </Link>
            <div className="my-1 border-t border-(--admin-line)" />
            <button
              type="button"
              disabled={isLoggingOut}
              onClick={() => {
                setUserMenuOpen(false);
                accountTriggerRef.current?.focus();
                onClose();
                logout();
              }}
              className={cn(accountActionClass, "text-(--color-status-danger) hover:bg-(--color-status-danger-bg) focus-visible:outline-(--color-status-danger) disabled:opacity-50")}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
              {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
