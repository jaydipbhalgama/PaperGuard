import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Download,
  ExternalLink,
  FileText,
  Fingerprint,
  Lock,
  X,
} from "lucide-react";
import type { ExamPaper, PaperStatus } from "../../types/papers";
import { getPaperBlobOrMock } from "../../services/paperStore";
import { Modal } from "../ui/Modal";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { CountdownLock } from "./CountdownLock";

interface PaperPreviewModalProps {
  paper: ExamPaper | null;
  open: boolean;
  onClose: () => void;
}

const STATUS_TONE: Record<
  PaperStatus,
  "neutral" | "primary" | "success" | "warning" | "danger"
> = {
  Draft: "neutral",
  Submitted: "primary",
  Approved: "success",
  Rejected: "danger",
};

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function formatDateTime(iso?: string): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function PaperPreviewModal({
  paper,
  open,
  onClose,
}: PaperPreviewModalProps) {
  const [now, setNow] = useState<number>(() => Date.now());
  const [busyAction, setBusyAction] = useState<"open" | "download" | null>(
    null
  );
  const [actionError, setActionError] = useState<string | null>(null);
  const objectUrlsRef = useRef<string[]>([]);
  const revokeTimersRef = useRef<number[]>([]);

  const revokeAllUrls = () => {
    for (const timer of revokeTimersRef.current) {
      window.clearTimeout(timer);
    }
    revokeTimersRef.current = [];
    for (const url of objectUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    objectUrlsRef.current = [];
  };

  useEffect(() => {
    setActionError(null);
    setBusyAction(null);
    if (!open) {
      revokeAllUrls();
    }
  }, [open, paper?.id]);

  useEffect(() => {
    return () => {
      revokeAllUrls();
    };
  }, []);

  const unlockMs = paper?.unlockAt ? new Date(paper.unlockAt).getTime() : NaN;
  const hasFutureUnlock =
    paper?.status === "Approved" &&
    Boolean(paper.unlockAt) &&
    !Number.isNaN(unlockMs) &&
    now < unlockMs;

  useEffect(() => {
    setNow(Date.now());
    if (!open || !hasFutureUnlock || Number.isNaN(unlockMs)) {
      return;
    }

    const interval = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= unlockMs) {
        window.clearInterval(interval);
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [open, hasFutureUnlock, unlockMs]);

  const isTimeLocked = Boolean(
    paper &&
      paper.status === "Approved" &&
      paper.unlockAt &&
      !Number.isNaN(unlockMs) &&
      now < unlockMs
  );

  const trackObjectUrl = (url: string, revokeAfterMs: number) => {
    objectUrlsRef.current.push(url);
    const timer = window.setTimeout(() => {
      URL.revokeObjectURL(url);
      objectUrlsRef.current = objectUrlsRef.current.filter((u) => u !== url);
      revokeTimersRef.current = revokeTimersRef.current.filter(
        (t) => t !== timer
      );
    }, revokeAfterMs);
    revokeTimersRef.current.push(timer);
  };

  const handleOpenPdf = async () => {
    if (!paper || isTimeLocked) return;
    setActionError(null);
    setBusyAction("open");
    try {
      const blob = await getPaperBlobOrMock(paper);
      const url = URL.createObjectURL(blob);
      trackObjectUrl(url, 60_000);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to open PDF preview."
      );
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownloadPdf = async () => {
    if (!paper || isTimeLocked) return;
    setActionError(null);
    setBusyAction("download");
    try {
      const blob = await getPaperBlobOrMock(paper);
      const url = URL.createObjectURL(blob);
      trackObjectUrl(url, 5_000);
      const link = document.createElement("a");
      link.href = url;
      link.download = paper.fileName || `${paper.subject}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to download PDF."
      );
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <Modal
      open={open && Boolean(paper)}
      onClose={onClose}
      titleId="paper-preview-modal-title"
    >
      {paper && (
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={STATUS_TONE[paper.status]}>{paper.status}</Badge>
                {paper.status === "Approved" && paper.unlockAt && (
                  <CountdownLock unlockAt={paper.unlockAt} />
                )}
              </div>
              <h2
                id="paper-preview-modal-title"
                className="text-lg font-semibold text-[var(--pg-text)] leading-snug"
              >
                {paper.subject}
              </h2>
              <p className="text-sm text-[var(--pg-muted)]">{paper.examName}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close paper details"
              className="rounded-[12px] p-1.5 text-[var(--pg-muted)] hover:bg-[var(--pg-surface-elevated)] hover:text-[var(--pg-text)] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface-elevated)] p-3.5 space-y-2.5 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="block text-[var(--pg-muted)]">Faculty</span>
                <span className="font-medium text-[var(--pg-text)]">
                  {paper.facultyName}
                </span>
              </div>
              <div>
                <span className="block text-[var(--pg-muted)]">Exam Date</span>
                <span className="font-medium text-[var(--pg-text)]">
                  {paper.examDate}
                </span>
              </div>
              <div>
                <span className="block text-[var(--pg-muted)]">File</span>
                <span className="inline-flex items-center gap-1 font-medium text-[var(--pg-text)] break-all">
                  <FileText
                    className="h-3.5 w-3.5 shrink-0 text-[#22D3EE]"
                    aria-hidden="true"
                  />
                  <span>{paper.fileName}</span>
                </span>
              </div>
              <div>
                <span className="block text-[var(--pg-muted)]">File Size</span>
                <span className="font-medium text-[var(--pg-text)]">
                  {formatBytes(paper.fileSize)}
                </span>
              </div>
            </div>

            {paper.unlockAt && (
              <div className="pt-2 border-t border-[var(--pg-border)]">
                <span className="block text-[var(--pg-muted)]">
                  Scheduled Unlock Time
                </span>
                <span className="font-medium text-[var(--pg-text)]">
                  {formatDateTime(paper.unlockAt)}
                </span>
              </div>
            )}

            <div className="pt-2 border-t border-[var(--pg-border)]">
              <span className="inline-flex items-center gap-1 text-[var(--pg-muted)] mb-1">
                <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
                <span>SHA-256 Fingerprint</span>
              </span>
              <code className="block font-mono text-[11px] leading-relaxed text-[var(--pg-text)] break-all rounded-[8px] bg-[var(--pg-bg)] border border-[var(--pg-border)] px-2.5 py-1.5">
                {paper.sha256}
              </code>
            </div>

            {paper.status === "Rejected" && paper.rejectionReason && (
              <div className="pt-2 border-t border-[var(--pg-border)]">
                <span className="block text-[#EF4444] font-medium mb-0.5">
                  Rejection Reason
                </span>
                <p className="text-[var(--pg-text)] leading-relaxed">
                  {paper.rejectionReason}
                </p>
              </div>
            )}
          </div>

          {isTimeLocked && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-[12px] border border-[#FACC15]/30 bg-[#FACC15]/10 px-3.5 py-3 text-xs text-[var(--pg-text)]"
            >
              <Lock
                className="h-4 w-4 shrink-0 text-[#FACC15] mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="font-medium">
                  Paper is time-locked until unlock date/time
                </p>
                <p className="text-[var(--pg-muted)]">
                  PDF preview and download are disabled until{" "}
                  {formatDateTime(paper.unlockAt)}.
                </p>
              </div>
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[12px] border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 py-2 text-xs text-[#EF4444]"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{actionError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={isTimeLocked || busyAction !== null}
              isLoading={busyAction === "download"}
              leftIcon={
                isTimeLocked ? (
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )
              }
              onClick={handleDownloadPdf}
            >
              Download PDF
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={isTimeLocked || busyAction !== null}
              isLoading={busyAction === "open"}
              leftIcon={
                isTimeLocked ? (
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                )
              }
              onClick={handleOpenPdf}
            >
              Open PDF
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
