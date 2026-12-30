import { AlertTriangle, Clock } from "lucide-react";
import { Button } from "../ui/Button";
import { Modal } from "../ui/Modal";

interface InactivityWarningModalProps {
  open: boolean;
  remainingSeconds: number;
  onStaySignedIn: () => void;
  onLogoutNow: () => void;
}

export function InactivityWarningModal({
  open,
  remainingSeconds,
  onStaySignedIn,
  onLogoutNow,
}: InactivityWarningModalProps) {
  const progressPct = Math.max(0, Math.min(100, (remainingSeconds / 30) * 100));

  return (
    <Modal open={open} titleId="idle-logout-title">
      <div className="space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#FACC15]/15 text-[#FACC15] border border-[#FACC15]/30">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <h2
              id="idle-logout-title"
              className="text-base font-semibold text-[var(--pg-text)]"
            >
              Session expiring due to inactivity
            </h2>
            <p className="text-sm text-[var(--pg-muted)]">
              For examination security, PaperGuard automatically logs out idle
              sessions after 5 minutes.
            </p>
          </div>
        </div>

        <div className="rounded-[12px] bg-[var(--pg-surface-elevated)] border border-[var(--pg-border)] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="inline-flex items-center gap-1.5 text-[var(--pg-muted)]">
              <Clock className="h-4 w-4 text-[#FACC15]" aria-hidden="true" />
              Auto-logout in
            </span>
            <span className="font-mono text-lg font-bold text-[#FACC15] tabular-nums">
              {remainingSeconds}s
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--pg-bg)]">
            <div
              className="h-full rounded-full bg-[#FACC15] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-1">
          <Button variant="secondary" onClick={onLogoutNow}>
            Log out now
          </Button>
          <Button variant="primary" onClick={onStaySignedIn}>
            Stay signed in
          </Button>
        </div>
      </div>
    </Modal>
  );
}
