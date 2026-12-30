import { NavLink } from "react-router-dom";
import {
  Award,
  CalendarClock,
  CheckSquare,
  FileLock2,
  FileText,
  KeyRound,
  LayoutDashboard,
  LogOut,
  PenSquare,
  ScrollText,
  Settings,
  ShieldAlert,
  Users,
  X,
} from "lucide-react";
import { ROLE_NAVIGATION } from "../../data/mockDashboards";
import type { UserRole } from "../../types/auth";
import { PaperGuardLogo } from "../ui/PaperGuardLogo";

const NAV_ICONS = {
  LayoutDashboard,
  FileText,
  Award,
  CalendarClock,
  ShieldAlert,
  FileLock2,
  PenSquare,
  CheckSquare,
  Users,
  Settings,
  ScrollText,
  KeyRound,
};

interface SidebarProps {
  role: UserRole;
  roleLabel: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

export function Sidebar({
  role,
  roleLabel,
  mobileOpen,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const items = ROLE_NAVIGATION[role];

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[var(--pg-surface)] border-r border-[var(--pg-border)] w-68">
      <div>
        <div className="flex h-16 items-center justify-between px-5 border-b border-[var(--pg-border)]">
          <PaperGuardLogo size="sm" subtitle={`${roleLabel} Portal`} />
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="lg:hidden rounded-[10px] p-1.5 text-[var(--pg-muted)] hover:text-[var(--pg-text)] hover:bg-[var(--pg-surface-elevated)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label={`${roleLabel} navigation`} className="p-3.5 space-y-1">
          <p className="px-3 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--pg-muted)]">
            Workspace
          </p>
          {items.map((item) => {
            const Icon = NAV_ICONS[item.iconName];
            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.isPhase1}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `group flex items-center justify-between gap-2.5 rounded-[12px] px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? "bg-[#2563EB]/15 text-[#2563EB] dark:text-[#60A5FA] border border-[#2563EB]/30"
                      : "text-[var(--pg-muted)] hover:text-[var(--pg-text)] hover:bg-[var(--pg-surface-elevated)] border border-transparent"
                  }`
                }
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {!item.isPhase1 && (
                  <span className="shrink-0 rounded-full bg-[var(--pg-surface-elevated)] px-2 py-0.5 text-[10px] font-medium text-[var(--pg-muted)] border border-[var(--pg-border)]">
                    {item.targetPhase ?? "Soon"}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="p-3.5 border-t border-[var(--pg-border)] space-y-2.5">
        <div className="rounded-[12px] bg-[var(--pg-surface-elevated)]/80 border border-[var(--pg-border)] px-3 py-2.5">
          <p className="text-[11px] font-medium text-[var(--pg-text)]">
            Session Protection Active
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--pg-muted)]">
            Auto-locks after 5 min idle
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-sm font-medium text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors duration-150 cursor-pointer"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block shrink-0">{navContent}</aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 flex h-full">{navContent}</div>
        </div>
      )}
    </>
  );
}
