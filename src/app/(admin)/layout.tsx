"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { AdminSidebar } from "@/components/layout/AdminSidebar";
import { AdminHeader } from "@/components/layout/AdminHeader";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoading } = useAuthStore();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const pageRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const restoreDrawerFocus = useRef(true);

  const closeSidebar = useCallback((restoreFocus = true) => {
    restoreDrawerFocus.current = restoreFocus;
    setIsSidebarOpen(false);
  }, []);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isLoading) return;
    if (!user || user.role === "Customer") {
      router.replace("/courts");
    }
  }, [user, isLoading, router]);

  useLayoutEffect(() => {
    if (!isSidebarOpen) return;

    const page = pageRef.current;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const previousOverflow = document.body.style.overflow;
    const handleBreakpoint = (event: MediaQueryListEvent) => {
      if (event.matches) closeSidebar();
    };

    if (page) page.inert = true;
    document.body.style.overflow = "hidden";
    desktop.addEventListener("change", handleBreakpoint);

    return () => {
      if (page) page.inert = false;
      document.body.style.overflow = previousOverflow;
      desktop.removeEventListener("change", handleBreakpoint);

      if (restoreDrawerFocus.current) {
        const trigger = menuTriggerRef.current;
        const target = trigger?.getClientRects().length ? trigger : mainRef.current;
        target?.focus({ preventScroll: true });
      }
    };
  }, [closeSidebar, isSidebarOpen]);

  if (isLoading || !user || user.role === "Customer") return null;
  return (
    <div className="admin-shell flex min-h-dvh bg-(--admin-canvas)">
      <a
        href="#admin-main"
        tabIndex={isSidebarOpen ? -1 : undefined}
        aria-hidden={isSidebarOpen || undefined}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-(--admin-radius-control) focus:bg-(--color-brand-strong) focus:px-4 focus:py-3 focus:text-white"
        onClick={() => mainRef.current?.focus()}
      >
        Bỏ qua điều hướng
      </a>
      <AdminSidebar
        isOpen={isSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={closeSidebar}
        onToggleCollapse={() => setIsSidebarCollapsed((collapsed) => !collapsed)}
      />
      <div ref={pageRef} className="admin-frame flex min-w-0 flex-1 flex-col bg-(--admin-panel)">
        <AdminHeader
          menuTriggerRef={menuTriggerRef}
          isMenuOpen={isSidebarOpen}
          onMenuClick={() => {
            restoreDrawerFocus.current = true;
            setIsSidebarOpen(true);
          }}
          onLookupOpen={() => closeSidebar(false)}
        />
        <main
          ref={mainRef}
          id="admin-main"
          tabIndex={-1}
          className="min-w-0 flex-1 scroll-mt-(--admin-header-height) px-(--admin-gutter) pt-6 pb-10"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
