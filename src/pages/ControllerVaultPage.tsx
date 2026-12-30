import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Lock,
  ShieldAlert,
  X,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import type { ExamPaper, PaperStatus } from "../types/papers";
import {
  approvePaper,
  getPapersForController,
  rejectPaper,
} from "../services/paperStore";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { CountdownLock } from "../components/papers/CountdownLock";
import { PaperPreviewModal } from "../components/papers/PaperPreviewModal";

type StatusFilter = "All" | "Submitted" | "Approved" | "Rejected";

const FILTER_TABS: StatusFilter[] = ["All", "Submitted", "Approved", "Rejected"];

const STATUS_TONE: Record<
  PaperStatus,
  "neutral" | "primary" | "success" | "warning" | "danger"
> = {
  Draft: "neutral",
  Submitted: "primary",
  Approved: "success",
  Rejected: "danger",
};

function toDateTimeLocalValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function getDefaultUnlockInput(paper: ExamPaper): string {
  const oneHourAhead = new Date(Date.now() + 60 * 60 * 1000);
  if (paper.examDate) {
    const parsedExamDate = new Date(`${paper.examDate}T09:00:00`);
    if (
      !Number.isNaN(parsedExamDate.getTime()) &&
      parsedExamDate.getTime() > Date.now()
    ) {
      return toDateTimeLocalValue(parsedExamDate);
    }
  }
  return toDateTimeLocalValue(oneHourAhead);
}

function truncateSha256(hash: string): string {
  if (hash.length <= 20) return hash;
  return `${hash.slice(0, 12)}…${hash.slice(-6)}`;
}

export function ControllerVaultPage() {
  const { user } = useAuth();
  const [papers, setPapers] = useState<ExamPaper[]>(() =>
    getPapersForController()
  );
  const [filter, setFilter] = useState<StatusFilter>("All");
  const [now, setNow] = useState<number>(() => Date.now());

  const [previewPaper, setPreviewPaper] = useState<ExamPaper | null>(null);

  const [approveTarget, setApproveTarget] = useState<ExamPaper | null>(null);
  const [unlockInput, setUnlockInput] = useState<string>("");
  const [approveError, setApproveError] = useState<string | null>(null);

  const [rejectTarget, setRejectTarget] = useState<ExamPaper | null>(null);
  const [rejectReason, setRejectReason] = useState<string>("");
  const [rejectError, setRejectError] = useState<string | null>(null);

  const refreshPapers = useCallback(() => {
    setPapers(getPapersForController());
  }, []);

  const hasActiveLocks = useMemo(
    () =>
      papers.some((p) => {
        if (p.status !== "Approved" || !p.unlockAt) return false;
        const ts = new Date(p.unlockAt).getTime();
        return !Number.isNaN(ts) && ts > now;
      }),
    [papers, now]
  );

  useEffect(() => {
    if (!hasActiveLocks) return;
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasActiveLocks]);

  const counts = useMemo(() => {
    const map: Record<StatusFilter, number> = {
      All: papers.length,
      Submitted: 0,
      Approved: 0,
      Rejected: 0,
    };
    for (const paper of papers) {
      if (paper.status === "Submitted") map.Submitted += 1;
      else if (paper.status === "Approved") map.Approved += 1;
      else if (paper.status === "Rejected") map.Rejected += 1;
    }
    return map;
  }, [papers]);

  const filteredPapers = useMemo(() => {
    if (filter === "All") return papers;
    return papers.filter((p) => p.status === filter);
  }, [papers, filter]);

  if (!user || user.role !== "controller") {
    return null;
  }

  const openApproveModal = (paper: ExamPaper) => {
    setApproveTarget(paper);
    setUnlockInput(getDefaultUnlockInput(paper));
    setApproveError(null);
  };

  const closeApproveModal = () => {
    setApproveTarget(null);
    setUnlockInput("");
    setApproveError(null);
  };

  const handleConfirmApprove = () => {
    if (!approveTarget) return;
    const trimmed = unlockInput.trim();
    if (!trimmed) {
      setApproveError("Please select an unlock date and time.");
      return;
    }
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      setApproveError("Please enter a valid unlock date and time.");
      return;
    }

    try {
      approvePaper(approveTarget.id, parsed.toISOString(), user);
      refreshPapers();
      closeApproveModal();
    } catch (err) {
      setApproveError(
        err instanceof Error ? err.message : "Failed to approve paper."
      );
    }
  };

  const openRejectModal = (paper: ExamPaper) => {
    setRejectTarget(paper);
    setRejectReason("");
    setRejectError(null);
  };

  const closeRejectModal = () => {
    setRejectTarget(null);
    setRejectReason("");
    setRejectError(null);
  };

  const handleConfirmReject = () => {
    if (!rejectTarget) return;
    const trimmed = rejectReason.trim();
    if (!trimmed) {
      setRejectError("Rejection reason is required.");
      return;
    }

    try {
      rejectPaper(rejectTarget.id, trimmed, user);
      refreshPapers();
      closeRejectModal();
    } catch (err) {
      setRejectError(
        err instanceof Error ? err.message : "Failed to reject paper."
      );
    }
  };

  const isPaperTimeLocked = (paper: ExamPaper): boolean => {
    if (paper.status !== "Approved" || !paper.unlockAt) return false;
    const ts = new Date(paper.unlockAt).getTime();
    return !Number.isNaN(ts) && now < ts;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--pg-text)]">
            Controller Paper Vault
          </h1>
          <p className="text-sm text-[var(--pg-muted)] mt-1">
            Review faculty submissions, verify SHA-256 fingerprints, and enforce
            scheduled exam unlock locks.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-[var(--pg-muted)]">
          <Clock className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
          <span>Time-locked papers remain sealed until unlock time</span>
        </div>
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--pg-border)] px-5 py-4">
          <div
            role="tablist"
            aria-label="Filter papers by review status"
            className="flex flex-wrap items-center gap-2"
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab)}
                  className={`inline-flex items-center gap-1.5 rounded-[12px] px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#2563EB] text-white shadow-sm shadow-[#2563EB]/20"
                      : "bg-[var(--pg-surface-elevated)] text-[var(--pg-muted)] border border-[var(--pg-border)] hover:text-[var(--pg-text)]"
                  }`}
                >
                  <span>{tab}</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-[var(--pg-bg)] text-[var(--pg-muted)]"
                    }`}
                  >
                    {counts[tab]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {filteredPapers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <FileCheck2
              className="h-10 w-10 text-[var(--pg-muted)]/60 mb-3"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-[var(--pg-text)]">
              No {filter === "All" ? "" : `${filter.toLowerCase()} `}papers in
              queue
            </p>
            <p className="text-xs text-[var(--pg-muted)] mt-1">
              Submitted faculty question papers will appear here for controller
              review.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--pg-border)] bg-[var(--pg-surface-elevated)]/60 text-[11px] font-semibold uppercase tracking-wider text-[var(--pg-muted)]">
                  <th className="py-3 px-5">Subject &amp; Exam</th>
                  <th className="py-3 px-4">Faculty</th>
                  <th className="py-3 px-4">Exam Date</th>
                  <th className="py-3 px-4">SHA-256 Fingerprint</th>
                  <th className="py-3 px-4">Status / Lock Countdown</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--pg-border)] text-sm">
                {filteredPapers.map((paper) => {
                  const locked = isPaperTimeLocked(paper);
                  return (
                    <tr
                      key={paper.id}
                      className="hover:bg-[var(--pg-surface-elevated)]/40 transition-colors"
                    >
                      <td className="py-4 px-5 align-top">
                        <div className="font-medium text-[var(--pg-text)]">
                          {paper.subject}
                        </div>
                        <div className="text-xs text-[var(--pg-muted)] mt-0.5">
                          {paper.examName}
                        </div>
                        <div className="text-[11px] text-[var(--pg-muted)]/80 mt-0.5">
                          {paper.fileName}
                        </div>
                      </td>
                      <td className="py-4 px-4 align-top text-xs text-[var(--pg-text)]">
                        {paper.facultyName}
                      </td>
                      <td className="py-4 px-4 align-top text-xs text-[var(--pg-text)] whitespace-nowrap">
                        {paper.examDate}
                      </td>
                      <td className="py-4 px-4 align-top">
                        <code
                          title={paper.sha256}
                          className="inline-block font-mono text-xs text-[var(--pg-muted)] bg-[var(--pg-surface-elevated)] border border-[var(--pg-border)] rounded-[8px] px-2 py-1"
                        >
                          {truncateSha256(paper.sha256)}
                        </code>
                      </td>
                      <td className="py-4 px-4 align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          <Badge tone={STATUS_TONE[paper.status]}>
                            {paper.status}
                          </Badge>
                          {paper.status === "Approved" && paper.unlockAt && (
                            <CountdownLock unlockAt={paper.unlockAt} />
                          )}
                          {paper.status === "Rejected" &&
                            paper.rejectionReason && (
                              <p
                                title={paper.rejectionReason}
                                className="max-w-[220px] truncate text-xs text-[#EF4444]"
                              >
                                {paper.rejectionReason}
                              </p>
                            )}
                        </div>
                      </td>
                      <td className="py-4 px-5 align-top">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={
                              locked ? (
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : (
                                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              )
                            }
                            onClick={() => setPreviewPaper(paper)}
                          >
                            {locked ? "Locked" : "View"}
                          </Button>

                          {paper.status === "Submitted" && (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                leftIcon={
                                  <CheckCircle2
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                }
                                onClick={() => openApproveModal(paper)}
                              >
                                Approve
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                leftIcon={
                                  <XCircle
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                }
                                onClick={() => openRejectModal(paper)}
                              >
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <PaperPreviewModal
        paper={previewPaper}
        open={Boolean(previewPaper)}
        onClose={() => setPreviewPaper(null)}
      />

      <Modal
        open={Boolean(approveTarget)}
        onClose={closeApproveModal}
        titleId="approve-paper-modal-title"
      >
        {approveTarget && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="approve-paper-modal-title"
                  className="text-lg font-semibold text-[var(--pg-text)]"
                >
                  Approve &amp; Schedule Unlock
                </h2>
                <p className="text-xs text-[var(--pg-muted)] mt-1">
                  {approveTarget.subject} · {approveTarget.examName}
                </p>
              </div>
              <button
                type="button"
                onClick={closeApproveModal}
                aria-label="Close approve modal"
                className="rounded-[12px] p-1.5 text-[var(--pg-muted)] hover:bg-[var(--pg-surface-elevated)] hover:text-[var(--pg-text)] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface-elevated)] px-3.5 py-2.5 text-xs text-[var(--pg-muted)]">
              Once approved, the paper stays cryptographically sealed in the
              vault until the configured unlock date and time.
            </div>

            <Input
              id="approve-unlock-datetime"
              type="datetime-local"
              label="Unlock Date & Time"
              value={unlockInput}
              onChange={(e) => {
                setUnlockInput(e.target.value);
                if (approveError) setApproveError(null);
              }}
              error={approveError ?? undefined}
              hint="PDF viewing and download remain locked until this timestamp."
              required
            />

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={closeApproveModal}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                }
                onClick={handleConfirmApprove}
              >
                Confirm Approval
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={closeRejectModal}
        titleId="reject-paper-modal-title"
      >
        {rejectTarget && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="reject-paper-modal-title"
                  className="text-lg font-semibold text-[var(--pg-text)]"
                >
                  Reject Question Paper
                </h2>
                <p className="text-xs text-[var(--pg-muted)] mt-1">
                  {rejectTarget.subject} · {rejectTarget.examName}
                </p>
              </div>
              <button
                type="button"
                onClick={closeRejectModal}
                aria-label="Close reject modal"
                className="rounded-[12px] p-1.5 text-[var(--pg-muted)] hover:bg-[var(--pg-surface-elevated)] hover:text-[var(--pg-text)] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-start gap-2 rounded-[12px] border border-[#EF4444]/30 bg-[#EF4444]/10 px-3.5 py-2.5 text-xs text-[var(--pg-text)]">
              <ShieldAlert
                className="h-4 w-4 shrink-0 text-[#EF4444] mt-0.5"
                aria-hidden="true"
              />
              <span>
                The faculty member will see your rejection reason and can revise
                and resubmit the paper.
              </span>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reject-paper-reason"
                className="block text-sm font-medium text-[var(--pg-text)]"
              >
                Rejection Reason
              </label>
              <textarea
                id="reject-paper-reason"
                rows={4}
                value={rejectReason}
                onChange={(e) => {
                  setRejectReason(e.target.value);
                  if (rejectError) setRejectError(null);
                }}
                placeholder="Explain what needs correction (e.g., missing rubric, incorrect exam code, unreadable scan)..."
                aria-invalid={Boolean(rejectError)}
                aria-describedby={
                  rejectError ? "reject-paper-reason-error" : undefined
                }
                className={`w-full rounded-[12px] bg-[var(--pg-input-bg)] px-3.5 py-2.5 text-sm text-[var(--pg-text)] placeholder:text-[var(--pg-muted)]/70 border transition-colors duration-200 resize-y ${
                  rejectError
                    ? "border-[#EF4444] focus:border-[#EF4444]"
                    : "border-[var(--pg-border-strong)] focus:border-[#2563EB]"
                }`}
              />
              {rejectError && (
                <p
                  id="reject-paper-reason-error"
                  role="alert"
                  className="text-xs font-medium text-[#EF4444]"
                >
                  {rejectError}
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={closeRejectModal}>
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                leftIcon={
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                }
                onClick={handleConfirmReject}
              >
                Confirm Rejection
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
