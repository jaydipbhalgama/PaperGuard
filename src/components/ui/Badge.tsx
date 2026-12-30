import type { ReactNode } from "react";
import type { StatTone } from "../../types/dashboard";

interface BadgeProps {
  children: ReactNode;
  tone?: StatTone | "neutral";
  className?: string;
}

const TONE_MAP: Record<StatTone | "neutral", string> = {
  primary: "bg-[#2563EB]/15 text-[#60A5FA] border-[#2563EB]/30",
  accent: "bg-[#22D3EE]/15 text-[#22D3EE] border-[#22D3EE]/30",
  success: "bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30",
  warning: "bg-[#FACC15]/15 text-[#FACC15] border-[#FACC15]/30",
  danger: "bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30",
  neutral:
    "bg-[var(--pg-surface-elevated)] text-[var(--pg-muted)] border-[var(--pg-border)]",
};

const LIGHT_TONE_OVERRIDE: Record<StatTone | "neutral", string> = {
  primary: "light:text-[#1D4ED8]",
  accent: "light:text-[#0E7490]",
  success: "light:text-[#15803D]",
  warning: "light:text-[#A16207]",
  danger: "light:text-[#B91C1C]",
  neutral: "",
};

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_MAP[tone]} ${LIGHT_TONE_OVERRIDE[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
