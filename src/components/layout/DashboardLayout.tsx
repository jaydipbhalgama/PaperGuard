import { useCallback, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { AlertCircle, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ROLE_NAVIGATION } from "../../data/mockDashboards";
import { useIdleLogout } from "../../hooks/useIdleLogout";
import { InactivityWarningModal } from "./InactivityWarningModal";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accessNotice, setAccessNotice] = useState<string | null>(null);

  useEffect(() => {
    const state = location.state as { accessDeniedFrom?: string } | null;
    if (state?.accessDeniedFrom) {
      setAccessNotice(
        `Access blocked: "${state.accessDeniedFrom}" belongs to another role. You were kept inside your authorized workspace.`
      );
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  const handleManualLogout = useCallback(() => {
    logout("You have been signed out of PaperGuard.");
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  const handleIdleLogout = useCallback(() => {
    logout("Your session expired after 5 minutes of inactivity.");
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  const { showWarning, remainingSeconds, staySignedIn } = useIdleLogout({
    enabled: Boolean(user),
    onTimeout: handleIdleLogout,
  });

  if (!user) return null;

  const navItems = ROLE_NAVIGATION[user.role];
  const matchedNav =
    navItems.find((item) => item.path === location.pathname) ?? navItems[0];

  return (
    <div className="flex min-h-screen bg-[var(--pg-bg)] text-[var(--pg-text)]">
      <Sidebar
        role={user.role}
        roleLabel={user.roleLabel}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleManualLogout}
      />

      <div className="flex flex-1 flex-col min-w-0">
        <TopBar
          user={user}
          pageTitle={matchedNav.label}
          onOpenMobileNav={() => setMobileOpen(true)}
          onLogout={handleManualLogout}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {accessNotice && (
            <div
              role="alert"
              className="mb-6 flex items-center justify-between gap-3 rounded-[12px] border border-[#EF4444]/35 bg-[#EF4444]/10 px-4 py-3 text-sm text-[#EF4444]"
            >
              <div className="flex items-center gap-2.5">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{accessNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setAccessNotice(null)}
                aria-label="Dismiss security notice"
                className="rounded-lg p-1 hover:bg-[#EF4444]/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <Outlet />
        </main>
      </div>

      <InactivityWarningModal
        open={showWarning}
        remainingSeconds={remainingSeconds}
        onStaySignedIn={staySignedIn}
        onLogoutNow={handleManualLogout}
      />
    </div>
  );
}
