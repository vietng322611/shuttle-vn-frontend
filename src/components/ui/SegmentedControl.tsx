import type { ComponentPropsWithRef, ComponentPropsWithoutRef } from "react";
import { cn } from "@/utils";

export function SegmentedControl({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      role="group"
      className={cn(
        "inline-flex w-fit max-w-full flex-wrap gap-1 rounded-[10px] border border-line bg-surface-soft p-1",
        className,
      )}
      {...props}
    />
  );
}

export function SegmentedButton({ className, ...props }: ComponentPropsWithRef<"button">) {
  const state = props["aria-selected"] ?? props["aria-pressed"];
  const isActive = state === true || state === "true";

  return (
    <button
      type="button"
      data-ui-motion="tab"
      className={cn(
        "inline-flex items-center rounded-[7px] px-4 py-2 font-sans text-[13px] font-semibold transition-all duration-150",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
        isActive ? "bg-white text-ink shadow-xs" : "text-ink-secondary hover:text-ink",
        className,
      )}
      {...props}
    />
  );
}
