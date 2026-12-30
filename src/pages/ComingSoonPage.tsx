import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Compass, Layers } from "lucide-react";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { useAuth } from "../context/AuthContext";
import { ROLE_NAVIGATION } from "../data/mockDashboards";
import { ROLE_HOME_PATHS } from "../data/mockUsers";

export function ComingSoonPage() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const navItems = ROLE_NAVIGATION[user.role];
  const currentItem = navItems.find((item) => item.path === location.pathname);
  const homePath = ROLE_HOME_PATHS[user.role];

  return (
    <motion.div
      key={location.pathname}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="mx-auto max-w-2xl py-8"
    >
      <Card className="p-8 sm:p-10 text-center space-y-6">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[12px] bg-[#2563EB]/15 text-[#22D3EE] border border-[#2563EB]/30">
          <Layers className="h-7 w-7" aria-hidden="true" />
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-center gap-2">
            <Badge tone="accent">
              {currentItem?.targetPhase ?? "Upcoming Phase"}
            </Badge>
            <Badge tone="neutral">{user.roleLabel} Module</Badge>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--pg-text)]">
            {currentItem?.label ?? "Feature"} — Coming Soon
          </h1>

          <p className="mx-auto max-w-md text-sm leading-relaxed text-[var(--pg-muted)]">
            {currentItem?.comingSoonDescription ??
              "This module is scheduled for an upcoming PaperGuard release. Phase 1 focuses on secure authentication, 2FA OTP, role isolation, and dashboard foundations."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link to={homePath}>
            <Button
              variant="primary"
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
            >
              Back to {user.roleLabel} Dashboard
            </Button>
          </Link>
          <div className="inline-flex items-center gap-1.5 text-xs text-[var(--pg-muted)] px-3 py-2">
            <Compass className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
            <span>Phase 1 Shell Active</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
