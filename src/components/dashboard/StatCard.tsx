import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Award,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  FileLock2,
  Lock,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useCountUp } from "../../hooks/useCountUp";
import type { StatCardData, StatTone } from "../../types/dashboard";
import { Badge } from "../ui/Badge";

const ICON_MAP = {
  FileCheck2,
  ShieldCheck,
  Clock,
  Award,
  FileLock2,
  ClipboardCheck,
  AlertTriangle,
  Users,
  Lock,
  CheckCircle2,
  Building2,
  Activity,
};

const ICON_TONE_CLASSES: Record<StatTone, string> = {
  primary: "bg-[#2563EB]/15 text-[#2563EB] dark:text-[#60A5FA]",
  accent: "bg-[#22D3EE]/15 text-[#0891B2] dark:text-[#22D3EE]",
  success: "bg-[#22C55E]/15 text-[#16A34A] dark:text-[#22C55E]",
  warning: "bg-[#FACC15]/15 text-[#CA8A04] dark:text-[#FACC15]",
  danger: "bg-[#EF4444]/15 text-[#DC2626] dark:text-[#EF4444]",
};

interface StatCardProps {
  card: StatCardData;
}

export function StatCard({ card }: StatCardProps) {
  const animatedValue = useCountUp(card.value, 260);
  const Icon = ICON_MAP[card.iconName];

  return (
    <motion.article
      variants={{
        hidden: { opacity: 0, y: 10 },
        visible: { opacity: 1, y: 0 },
      }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      whileHover={{ y: -3, transition: { duration: 0.16 } }}
      className="rounded-[12px] bg-[var(--pg-surface)] border border-[var(--pg-border)] p-5 shadow-[var(--pg-shadow)] transition-colors duration-200 hover:border-[var(--pg-border-strong)]"
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-[10px] ${ICON_TONE_CLASSES[card.tone]}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
        <Badge tone={card.tone}>{card.badgeText}</Badge>
      </div>

      <div className="mt-4 space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--pg-muted)]">
          {card.label}
        </p>
        <p className="text-3xl font-bold tracking-tight text-[var(--pg-text)] tabular-nums">
          {card.prefix ?? ""}
          {animatedValue.toLocaleString()}
          {card.suffix ?? ""}
        </p>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[var(--pg-muted)]">
        {card.caption}
      </p>
    </motion.article>
  );
}
