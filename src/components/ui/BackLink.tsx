import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/utils";

interface BackLinkProps {
  href: string;
  children: ReactNode;
  icon?: string;
  className?: string;
}

export function BackLink({
  href,
  children,
  icon = "arrow_back",
  className,
}: BackLinkProps) {
  return (
    <Link
      href={href}
      data-ui-button=""
      className={cn(
        "group inline-flex h-[40px] items-center justify-center gap-2 rounded-[8px] border border-line-strong bg-white px-3.5 font-sans text-[13px] font-semibold leading-[18px] text-ink-secondary",
        "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-ink-muted hover:bg-surface-bg hover:text-ink hover:shadow-[0_6px_14px_-4px_rgba(0,0,0,0.1),0_2px_4px_-1px_rgba(0,0,0,0.06)]",
        "active:translate-y-0 active:scale-[0.98] active:bg-surface-soft active:shadow-none",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2",
        className
      )}
    >
      <span
        className="material-symbols-outlined text-[18px] transition-transform duration-200 group-hover:-translate-x-0.5"
        aria-hidden="true"
      >
        {icon}
      </span>
      {children}
    </Link>
  );
}

