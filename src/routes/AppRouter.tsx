import { Navigate, Route, Routes } from "react-router-dom";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { ROLE_HOME_PATHS } from "../data/mockUsers";
import { ComingSoonPage } from "../pages/ComingSoonPage";
import { ControllerVaultPage } from "../pages/ControllerVaultPage";
import { FacultyPapersPage } from "../pages/FacultyPapersPage";
import { LoginPage } from "../pages/LoginPage";
import { NotFoundPage } from "../pages/NotFoundPage";
import { OtpPage } from "../pages/OtpPage";
import { RoleDashboardPage } from "../pages/RoleDashboardPage";
import { ProtectedRoute } from "./ProtectedRoute";

function RootRedirect() {
  const { user, isAuthenticated, pendingOtp } = useAuth();

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_HOME_PATHS[user.role]} replace />;
  }
  if (pendingOtp) {
    return <Navigate to="/verify-otp" replace />;
  }
  return <Navigate to="/login" replace />;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/verify-otp" element={<OtpPage />} />

      {/* Student isolated routes */}
      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route path="/student" element={<DashboardLayout />}>
          <Route index element={<RoleDashboardPage />} />
          <Route path="schedule" element={<ComingSoonPage />} />
          <Route path="marks" element={<ComingSoonPage />} />
          <Route path="reevaluation" element={<ComingSoonPage />} />
          <Route path="*" element={<ComingSoonPage />} />
        </Route>
      </Route>

      {/* Faculty isolated routes */}
      <Route element={<ProtectedRoute allowedRole="faculty" />}>
        <Route path="/faculty" element={<DashboardLayout />}>
          <Route index element={<RoleDashboardPage />} />
          <Route path="papers" element={<FacultyPapersPage />} />
          <Route path="marks-entry" element={<ComingSoonPage />} />
          <Route path="moderation" element={<ComingSoonPage />} />
          <Route path="*" element={<ComingSoonPage />} />
        </Route>
      </Route>

      {/* Exam Controller isolated routes */}
      <Route element={<ProtectedRoute allowedRole="controller" />}>
        <Route path="/controller" element={<DashboardLayout />}>
          <Route index element={<RoleDashboardPage />} />
          <Route path="vault" element={<ControllerVaultPage />} />
          <Route path="approvals" element={<ComingSoonPage />} />
          <Route path="alerts" element={<ComingSoonPage />} />
          <Route path="*" element={<ComingSoonPage />} />
        </Route>
      </Route>

      {/* Admin isolated routes */}
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<RoleDashboardPage />} />
          <Route path="users" element={<ComingSoonPage />} />
          <Route path="audit-logs" element={<ComingSoonPage />} />
          <Route path="settings" element={<ComingSoonPage />} />
          <Route path="*" element={<ComingSoonPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
