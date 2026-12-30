import { Menu, Moon, Shield, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import type { AuthUser } from "../../types/auth";
import { ProfileMenu } from "./ProfileMenu";

interface TopBarProps {
  user: AuthUser;
  pageTitle: string;
  onOpenMobileNav: () => void;
  onLogout: () => void;
}

export function TopBar({
  user,
  pageTitle,
  onOpenMobileNav,
  onLogout,
}: TopBarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[var(--pg-border)] bg-[var(--pg-surface)]/90 backdrop-blur-md px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="lg:hidden rounded-[10px] border border-[var(--pg-border)] p-2 text-[var(--pg-muted)] hover:text-[var(--pg-text)] hover:bg-[var(--pg-surface-elevated)] cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h2 className="truncate text-sm sm:text-base font-semibold text-[var(--pg-text)]">
            {pageTitle}
          </h2>
          <p className="hidden sm:flex items-center gap-1.5 text-xs text-[var(--pg-muted)]">
            <Shield className="h-3 w-3 text-[#22D3EE]" aria-hidden="true" />
            <span>Protected Role Boundary · {user.roleLabel}</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={
            theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
          }
          title={
            theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
          }
          className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface-elevated)]/70 text-[var(--pg-text)] hover:border-[#22D3EE]/50 transition-colors duration-150 cursor-pointer"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          )}
        </button>

        <ProfileMenu user={user} onLogout={onLogout} />
      </div>
    </header>
  );
}
