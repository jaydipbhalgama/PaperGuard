import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Sun,
} from "lucide-react";
import { AuthBrandPanel } from "../components/auth/AuthBrandPanel";
import { DemoAccountsPanel } from "../components/auth/DemoAccountsPanel";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { PaperGuardLogo } from "../components/ui/PaperGuardLogo";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { ROLE_HOME_PATHS } from "../data/mockUsers";

interface FieldErrors {
  identifier?: string;
  password?: string;
}

export function LoginPage() {
  const {
    user,
    pendingOtp,
    isAuthenticated,
    logoutNotice,
    clearLogoutNotice,
    login,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (pendingOtp && !isAuthenticated) {
      navigate("/verify-otp", { replace: true });
    }
  }, [pendingOtp, isAuthenticated, navigate]);

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_HOME_PATHS[user.role]} replace />;
  }

  const validate = (): boolean => {
    const nextErrors: FieldErrors = {};
    const trimmedId = identifier.trim();

    if (!trimmedId) {
      nextErrors.identifier = "Enter your institutional email or ID.";
    } else if (
      trimmedId.includes("@") &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedId)
    ) {
      nextErrors.identifier = "Enter a valid email address.";
    } else if (trimmedId.length < 4) {
      nextErrors.identifier = "Institutional ID must be at least 4 characters.";
    }

    if (!password) {
      nextErrors.password = "Enter your password.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    clearLogoutNotice();

    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await login({ identifier, password });
      navigate("/verify-otp");
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to sign in right now."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoFill = (email: string, demoPass: string) => {
    setIdentifier(email);
    setPassword(demoPass);
    setFieldErrors({});
    setFormError(null);
    clearLogoutNotice();
  };

  return (
    <div className="flex min-h-screen bg-[var(--pg-bg)] text-[var(--pg-text)]">
      <AuthBrandPanel />

      <main className="relative flex flex-1 flex-col justify-between p-6 sm:p-10 lg:p-12">
        {/* Top bar for mobile brand + theme toggle */}
        <div className="flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <PaperGuardLogo size="sm" subtitle="Exam & Marks Portal" />
          </div>
          <div className="hidden lg:block" />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
            }
            className="inline-flex h-10 items-center gap-2 rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface)] px-3 text-xs font-medium text-[var(--pg-text)] hover:border-[#22D3EE]/50 transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <>
                <Sun className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
                <span>Light mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                <span>Dark mode</span>
              </>
            )}
          </button>
        </div>

        {/* Form card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="mx-auto my-auto w-full max-w-md py-6 space-y-5"
        >
          <div className="lg:hidden space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#22D3EE]">
              Every paper protected. Every mark accounted for.
            </p>
          </div>

          <Card className="space-y-6">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--pg-text)]">
                Sign in to PaperGuard
              </h2>
              <p className="text-sm text-[var(--pg-muted)]">
                Enter your college credentials to receive a 6-digit OTP
                verification prompt.
              </p>
            </div>

            {logoutNotice && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-[12px] border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-3.5 py-3 text-xs text-[var(--pg-text)]"
              >
                <CheckCircle2
                  className="h-4 w-4 text-[#22D3EE] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{logoutNotice}</span>
              </div>
            )}

            {formError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[12px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-3 text-xs font-medium text-[#EF4444]"
              >
                <AlertCircle
                  className="h-4 w-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <Input
                id="login-identifier"
                label="Institutional Email or ID"
                type="text"
                autoComplete="username"
                placeholder="e.g. student@paperguard.test or STU-2026-104"
                value={identifier}
                error={fieldErrors.identifier}
                leftIcon={<Mail className="h-4 w-4" />}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  if (fieldErrors.identifier) {
                    setFieldErrors((prev) => ({ ...prev, identifier: undefined }));
                  }
                }}
              />

              <Input
                id="login-password"
                label="Password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                error={fieldErrors.password}
                leftIcon={<Lock className="h-4 w-4" />}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                rightAdornment={
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="rounded-lg p-1.5 text-[var(--pg-muted)] hover:text-[var(--pg-text)] transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                }
              />

              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                className="w-full"
              >
                {isSubmitting ? "Verifying credentials..." : "Continue to OTP"}
              </Button>
            </form>
          </Card>

          <DemoAccountsPanel onSelectAccount={handleDemoFill} />
        </motion.div>

        <p className="text-center text-xs text-[var(--pg-muted)]">
          PaperGuard Portal · Phase 1 Mock Environment (No backend or external
          keys)
        </p>
      </main>
    </div>
  );
}
