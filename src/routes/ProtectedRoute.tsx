import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLE_HOME_PATHS } from "../data/mockUsers";
import type { UserRole } from "../types/auth";

interface ProtectedRouteProps {
  allowedRole: UserRole;
}

export function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const { user, isAuthenticated, pendingOtp } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    if (pendingOtp) {
      return <Navigate to="/verify-otp" replace />;
    }
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== allowedRole) {
    return (
      <Navigate
        to={ROLE_HOME_PATHS[user.role]}
        replace
        state={{ accessDeniedFrom: location.pathname }}
      />
    );
  }

  return <Outlet />;
}
