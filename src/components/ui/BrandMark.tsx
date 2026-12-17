import { cn } from "@/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[var(--color-brand-strong)] text-white",
        className,
      )}
    >
      <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
        sports_tennis
      </span>
    </span>
  );
}
