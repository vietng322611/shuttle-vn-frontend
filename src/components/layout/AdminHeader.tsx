"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { usePathname } from "next/navigation";

import { QuickLookupModal } from "@/components/booking/QuickLookupModal";
import { getAdminPageLabel } from "@/components/layout/AdminSidebar";

interface AdminHeaderProps {
  menuTriggerRef: RefObject<HTMLButtonElement>;
  isMenuOpen: boolean;
  onMenuClick: () => void;
  onLookupOpen: () => void;
}

export function AdminHeader({ menuTriggerRef, isMenuOpen, onMenuClick, onLookupOpen }: AdminHeaderProps) {
  const pathname = usePathname();
  const pageLabel = getAdminPageLabel(pathname);
  const [isLookupOpen, setIsLookupOpen] = useState(false);
  const lookupTriggerRef = useRef<HTMLButtonElement>(null);
  const lookupOpenerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setIsLookupOpen(false);
  }, [pathname]);

  const restoreLookupFocus = useCallback(() => {
    const opener = lookupOpenerRef.current;
    // Route changes can remove both dialogs in the same commit.
    queueMicrotask(() => {
      if (document.querySelector("dialog:modal")) return;
      if (opener?.isConnected) {
        opener.focus({ preventScroll: true });
        if (document.activeElement === opener) return;
      }
      const fallback = lookupTriggerRef.current ?? document.getElementById("admin-main");
      fallback?.focus({ preventScroll: true });
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (isLookupOpen) return;
        const active = document.activeElement;
        lookupOpenerRef.current = !isMenuOpen && active instanceof HTMLElement && active !== document.body
          ? active
          : lookupTriggerRef.current;
        if (isMenuOpen) onLookupOpen();
        setIsLookupOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLookupOpen, isMenuOpen, onLookupOpen]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-(--admin-header-height) shrink-0 items-center gap-3 border-b border-(--admin-line) bg-(--admin-panel) px-(--admin-gutter) text-(--admin-ink) lg:rounded-t-(--admin-radius-frame)">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            ref={menuTriggerRef}
            type="button"
            onClick={onMenuClick}
            aria-label="Mở menu điều hướng"
            aria-controls="admin-sidebar"
            aria-expanded={isMenuOpen}
            className="inline-flex size-(--admin-control-min-size) shrink-0 items-center justify-center rounded-(--admin-radius-control) border border-(--admin-line) bg-(--admin-panel) transition-colors hover:bg-(--admin-subtle) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand-primary) lg:hidden"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              menu
            </span>
          </button>

          {pageLabel !== "Không gian quản trị" && (
            <span className="hidden shrink-0 items-center gap-3 text-[length:var(--admin-label-size)] text-(--admin-ink-secondary) min-[1440px]:flex" aria-hidden="true">
              Không gian quản trị <span className="text-(--admin-ink-muted)">/</span>
            </span>
          )}
          <p className="truncate text-[length:var(--admin-body-size)] leading-(--admin-body-leading) font-semibold">
            {pageLabel}
          </p>
        </div>

        <button
          ref={lookupTriggerRef}
          type="button"
          data-admin-motion="search"
          onClick={(event) => {
            lookupOpenerRef.current = event.currentTarget;
            setIsLookupOpen(true);
          }}
          aria-label="Tra cứu nhanh"
          aria-keyshortcuts="Control+K Meta+K"
          aria-haspopup="dialog"
          aria-expanded={isLookupOpen}
          className="flex size-(--admin-control-min-size) shrink-0 items-center justify-center gap-2 rounded-(--admin-radius-control) border border-(--admin-line) bg-(--admin-panel) text-(--admin-ink-secondary) transition-colors hover:bg-(--admin-subtle) hover:text-(--admin-ink) active:bg-(--color-brand-subtle) active:text-(--color-brand-active) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-brand-primary) md:w-[min(34vw,400px)] md:justify-start md:rounded-full md:border-transparent md:bg-(--admin-subtle) md:px-3.5 md:hover:border-(--admin-control-line)"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            search
          </span>
          <span className="hidden text-[length:var(--admin-label-size)] leading-(--admin-label-leading) md:inline">
            Tra cứu nhanh
          </span>
          <kbd className="ml-auto hidden whitespace-nowrap rounded-sm border border-(--admin-line) bg-(--admin-panel) px-2 py-0.5 font-sans text-[length:var(--admin-caption-size)] leading-(--admin-caption-leading) text-(--admin-ink-muted) md:inline" aria-hidden="true">
            Ctrl K
          </kbd>
        </button>

        <div id="admin-header-actions" className="flex shrink-0 items-center gap-2 empty:hidden xl:flex xl:min-w-0 xl:flex-1 xl:justify-end xl:empty:flex" />
      </header>

      {isLookupOpen && (
        <QuickLookupModal
          onClose={() => setIsLookupOpen(false)}
          restoreFocus={restoreLookupFocus}
        />
      )}
    </>
  );
}
