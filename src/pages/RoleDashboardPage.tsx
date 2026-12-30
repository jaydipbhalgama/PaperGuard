import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, LockKeyhole, ShieldCheck } from "lucide-react";
import { DashboardSkeleton } from "../components/dashboard/DashboardSkeleton";
import { StatCard } from "../components/dashboard/StatCard";
import { Badge } from "../components/ui/Badge";
import { Card } from "../components/ui/Card";
import { useAuth } from "../context/AuthContext";
import { ROLE_DASHBOARDS, ROLE_NAVIGATION } from "../data/mockDashboards";

export function RoleDashboardPage() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = window.setTimeout(() => {
      setIsLoading(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [user?.role]);

  if (!user) return null;

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  const config = ROLE_DASHBOARDS[user.role];
  const upcomingLinks = ROLE_NAVIGATION[user.role].filter(
    (item) => !item.isPhase1
  );

  return (
    <motion.div
      key={user.role}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className="space-y-6"
    >
      {/* Role Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--pg-text)]">
              {config.title}
            </h1>
            <Badge tone="accent">{user.roleLabel}</Badge>
          </div>
          <p className="text-sm text-[var(--pg-muted)]">{config.subtitle}</p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface)] px-3.5 py-2 text-xs text-[var(--pg-muted)] self-start sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-[#22C55E]" aria-hidden="true" />
          <span>ID:</span>
          <span className="font-mono font-semibold text-[var(--pg-text)]">
            {user.code}
          </span>
        </div>
      </div>

      {/* Security Notice Banner */}
      <div className="flex items-center gap-3 rounded-[12px] border border-[#2563EB]/30 bg-[#2563EB]/10 px-4 py-3.5 text-sm text-[var(--pg-text)]">
        <ShieldCheck
          className="h-5 w-5 text-[#22D3EE] shrink-0"
          aria-hidden="true"
        />
        <p className="text-xs sm:text-sm leading-relaxed">
          {config.securityBanner}
        </p>
      </div>

      {/* Staggered KPI Summary Cards */}
      <motion.section
        aria-label="Role summary metrics"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: 0.05,
            },
          },
        }}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
      >
        {config.cards.map((card) => (
          <StatCard key={card.id} card={card} />
        ))}
      </motion.section>

      {/* Phase 1 Status & Upcoming Modules Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 space-y-3">
          <div className="flex items-center gap-2">
            <LockKeyhole className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
            <h2 className="text-base font-semibold text-[var(--pg-text)]">
              Phase 1 Security Scope Active
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[var(--pg-muted)]">
            {config.phaseNote}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge tone="success">2FA OTP Verified</Badge>
            <Badge tone="primary">Role Route Guarded</Badge>
            <Badge tone="neutral">5-Min Idle Auto-Logout</Badge>
          </div>
        </Card>

        <Card className="space-y-3">
          <h2 className="text-base font-semibold text-[var(--pg-text)]">
            Upcoming Modules
          </h2>
          <ul className="space-y-2">
            {upcomingLinks.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.path}
                  className="group flex items-center justify-between rounded-[10px] border border-[var(--pg-border)] bg-[var(--pg-surface-elevated)]/60 px-3 py-2 text-xs font-medium text-[var(--pg-text)] hover:border-[#22D3EE]/50 transition-colors"
                >
                  <span>{item.label}</span>
                  <span className="inline-flex items-center gap-1 text-[var(--pg-muted)] group-hover:text-[#22D3EE]">
                    {item.targetPhase ?? "Soon"}
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </motion.div>
  );
}
