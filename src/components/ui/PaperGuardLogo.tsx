import { ShieldCheck } from "lucide-react";

interface PaperGuardLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  subtitle?: string;
}

export function PaperGuardLogo({
  size = "md",
  showText = true,
  subtitle,
}: PaperGuardLogoProps) {
  const boxClass =
    size === "lg"
      ? "h-12 w-12 rounded-[12px]"
      : size === "sm"
      ? "h-8 w-8 rounded-[10px]"
      : "h-10 w-10 rounded-[12px]";

  const iconClass =
    size === "lg" ? "h-6 w-6" : size === "sm" ? "h-4 w-4" : "h-5 w-5";

  const titleClass =
    size === "lg"
      ? "text-xl font-bold tracking-tight"
      : size === "sm"
      ? "text-base font-semibold tracking-tight"
      : "text-lg font-bold tracking-tight";

  return (
    <div className="inline-flex items-center gap-3">
      <div
        className={`${boxClass} relative flex items-center justify-center bg-gradient-to-br from-[#2563EB] to-[#22D3EE] text-white shadow-md shadow-[#2563EB]/25 shrink-0`}
      >
        <ShieldCheck className={iconClass} strokeWidth={2.2} aria-hidden="true" />
      </div>
      {showText && (
        <div className="leading-tight">
          <span className={`${titleClass} block text-[var(--pg-text)]`}>
            Paper<span className="text-[#22D3EE]">Guard</span>
          </span>
          {subtitle && (
            <span className="block text-xs text-[var(--pg-muted)]">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
