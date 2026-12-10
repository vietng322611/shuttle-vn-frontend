import { APP_CONFIG } from "@/config/app";
import { cn } from "@/utils";

interface HotlineLinkProps {
  className?: string;
  variant?: "default" | "number" | "support" | "footer";
}

export function HotlineLink({ className, variant = "default" }: HotlineLinkProps) {
  const { display, tel } = APP_CONFIG.hotline;

  return (
    <a
      href={`tel:${tel}`}
      aria-label={variant === "number" ? `Hotline ${display}` : undefined}
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      {variant === "default" && (
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">call</span>
      )}
      {variant === "support" && <span>Hotline hỗ trợ</span>}
      <span className={variant === "default" ? undefined : "tabular-nums"}>
        {variant === "default" && "Hotline: "}
        {variant === "footer" && "Hotline "}
        {display}
      </span>
    </a>
  );
}
