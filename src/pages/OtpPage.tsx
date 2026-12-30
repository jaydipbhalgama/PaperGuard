import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { AuthBrandPanel } from "../components/auth/AuthBrandPanel";
import { OtpInput } from "../components/auth/OtpInput";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PaperGuardLogo } from "../components/ui/PaperGuardLogo";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { DEMO_OTP, ROLE_HOME_PATHS } from "../data/mockUsers";

export function OtpPage() {
  const {
    user,
    pendingOtp,
    isAuthenticated,
    verifyOtp,
    resendOtp,
    cancelPendingOtp,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resendInfo, setResendInfo] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState<number>(() => {
    if (!pendingOtp) return 30;
    return Math.max(
      0,
      Math.ceil((pendingOtp.resendAvailableAt - Date.now()) / 1000)
    );
  });

  useEffect(() => {
    if (!pendingOtp) return;

    const updateTimer = () => {
      const remaining = Math.max(
        0,
        Math.ceil((pendingOtp.resendAvailableAt - Date.now()) / 1000)
      );
      setCooldown(remaining);
    };

    updateTimer();
    const id = window.setInterval(updateTimer, 500);
    return () => window.clearInterval(id);
  }, [pendingOtp]);

  if (isAuthenticated && user) {
    return <Navigate to={ROLE_HOME_PATHS[user.role]} replace />;
  }

  if (!pendingOtp) {
    return <Navigate to="/login" replace />;
  }

  const submitCode = async (codeToVerify: string) => {
    setError(null);
    setResendInfo(null);

    if (codeToVerify.length !== 6) {
      setError("Please enter all 6 digits of your verification code.");
      return;
    }

    setIsVerifying(true);
    try {
      const session = await verifyOtp(codeToVerify);
      navigate(ROLE_HOME_PATHS[session.user.role], { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "OTP verification failed."
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitCode(otp);
  };

  const handleResend = async () => {
    if (cooldown > 0 || isResending) return;
    setError(null);
    setResendInfo(null);
    setIsResending(true);
    try {
      await resendOtp();
      setOtp("");
      setResendInfo(`A fresh 6-digit demo code (${DEMO_OTP}) has been issued.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not resend verification code."
      );
    } finally {
      setIsResending(false);
    }
  };

  const handleBack = () => {
    cancelPendingOtp();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[var(--pg-bg)] text-[var(--pg-text)]">
      <AuthBrandPanel />

      <main className="relative flex flex-1 flex-col justify-between p-6 sm:p-10 lg:p-12">
        <div className="flex items-center justify-between gap-4">
          <div className="lg:hidden">
            <PaperGuardLogo size="sm" subtitle="2FA Verification" />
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

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="mx-auto my-auto w-full max-w-md py-6 space-y-5"
        >
          <Card className="space-y-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/30">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <Badge tone="primary">{pendingOtp.user.roleLabel}</Badge>
            </div>

            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-[var(--pg-text)]">
                Two-Factor Verification
              </h2>
              <p className="text-sm text-[var(--pg-muted)]">
                Enter the 6-digit code for{" "}
                <span className="font-medium text-[var(--pg-text)]">
                  {pendingOtp.user.email}
                </span>
                . You can also paste all 6 digits directly.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[12px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3.5 py-3 text-xs font-medium text-[#EF4444]"
              >
                <AlertCircle
                  className="h-4 w-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            {resendInfo && (
              <div
                role="status"
                className="flex items-start gap-2.5 rounded-[12px] border border-[#22C55E]/35 bg-[#22C55E]/10 px-3.5 py-3 text-xs text-[#22C55E]"
              >
                <CheckCircle2
                  className="h-4 w-4 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{resendInfo}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <OtpInput
                value={otp}
                onChange={(val) => {
                  setOtp(val);
                  if (error) setError(null);
                }}
                disabled={isVerifying}
                hasError={Boolean(error)}
              />

              <div className="flex items-center justify-between text-xs">
                <span className="text-[var(--pg-muted)]">
                  Demo OTP:{" "}
                  <code className="rounded bg-[var(--pg-surface-elevated)] px-1.5 py-0.5 font-mono text-[var(--pg-text)] border border-[var(--pg-border)]">
                    {DEMO_OTP}
                  </code>
                </span>

                {cooldown > 0 ? (
                  <span className="font-medium text-[var(--pg-muted)] tabular-nums">
                    Resend in {cooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={isResending}
                    className="inline-flex items-center gap-1.5 font-semibold text-[#22D3EE] hover:underline disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${
                        isResending ? "animate-spin" : ""
                      }`}
                      aria-hidden="true"
                    />
                    <span>{isResending ? "Sending..." : "Resend code"}</span>
                  </button>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                isLoading={isVerifying}
                className="w-full"
              >
                {isVerifying
                  ? "Unlocking workspace..."
                  : "Verify & Open Dashboard"}
              </Button>
            </form>

            <div className="border-t border-[var(--pg-border)] pt-4">
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-2 text-xs font-medium text-[var(--pg-muted)] hover:text-[var(--pg-text)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign in with a different account</span>
              </button>
            </div>
          </Card>
        </motion.div>

        <p className="text-center text-xs text-[var(--pg-muted)]">
          Verified sessions enforce strict role-based URL isolation
        </p>
      </main>
    </div>
  );
}
