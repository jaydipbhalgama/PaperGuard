import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Lock,
  Pencil,
  RotateCcw,
  Save,
  Send,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { PaperDropzone } from "../components/papers/PaperDropzone";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Input } from "../components/ui/Input";
import { useAuth } from "../context/AuthContext";
import {
  deleteDraftPaper,
  getPapersForFaculty,
  saveDraftPaper,
  submitPaperForReview,
} from "../services/paperStore";
import type { ExamPaper, PaperStatus } from "../types/papers";

interface FormErrors {
  subject?: string;
  examName?: string;
  examDate?: string;
  file?: string;
}

interface StatusBanner {
  tone: "success" | "error";
  message: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function truncateHash(hash: string): string {
  if (hash.length <= 18) return hash;
  return `${hash.slice(0, 10)}…${hash.slice(-8)}`;
}

function formatDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusBadgeTone(
  status: PaperStatus
): "neutral" | "primary" | "success" | "danger" {
  switch (status) {
    case "Draft":
      return "neutral";
    case "Submitted":
      return "primary";
    case "Approved":
      return "success";
    case "Rejected":
      return "danger";
  }
}

export function FacultyPapersPage() {
  const { user } = useAuth();
  const formCardRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [papers, setPapers] = useState<ExamPaper[]>([]);
  const [editingPaper, setEditingPaper] = useState<ExamPaper | null>(null);

  const [subject, setSubject] = useState("");
  const [examName, setExamName] = useState("");
  const [examDate, setExamDate] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const [pendingAction, setPendingAction] = useState<"draft" | "submit" | null>(
    null
  );
  const [busyPaperId, setBusyPaperId] = useState<string | null>(null);
  const [copiedPaperId, setCopiedPaperId] = useState<string | null>(null);
  const [banner, setBanner] = useState<StatusBanner | null>(null);

  const refreshPapers = useCallback(() => {
    if (!user || user.role !== "faculty") return;
    setPapers(getPapersForFaculty(user.id));
  }, [user]);

  useEffect(() => {
    refreshPapers();
  }, [refreshPapers]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!user || user.role !== "faculty") {
    return null;
  }

  const resetForm = () => {
    setEditingPaper(null);
    setSubject("");
    setExamName("");
    setExamDate("");
    setSelectedFile(null);
    setFormErrors({});
  };

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!subject.trim()) {
      errors.subject = "Subject code and title are required.";
    }
    if (!examName.trim()) {
      errors.examName = "Exam name is required.";
    }
    if (!examDate) {
      errors.examDate = "Exam date is required.";
    }
    if (!editingPaper && !selectedFile) {
      errors.file = "Please attach a question paper PDF (max 5 MB).";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSaveOrSubmit = async (mode: "draft" | "submit") => {
    setBanner(null);
    if (!validateForm()) return;

    setPendingAction(mode);
    try {
      const payload = {
        id: editingPaper?.id,
        user,
        subject: subject.trim(),
        examName: examName.trim(),
        examDate,
        file: selectedFile ?? undefined,
      };

      const saved =
        mode === "draft"
          ? await saveDraftPaper(payload)
          : await submitPaperForReview(payload);

      refreshPapers();
      resetForm();
      setBanner({
        tone: "success",
        message:
          mode === "draft"
            ? `Saved "${saved.subject}" as a draft.`
            : `Submitted "${saved.subject}" to the Exam Controller for review.`,
      });
    } catch (err) {
      setBanner({
        tone: "error",
        message:
          err instanceof Error
            ? err.message
            : "Unable to process paper. Please check your inputs and try again.",
      });
    } finally {
      setPendingAction(null);
    }
  };

  const handleStartEdit = (paper: ExamPaper) => {
    setBanner(null);
    setEditingPaper(paper);
    setSubject(paper.subject);
    setExamName(paper.examName);
    setExamDate(paper.examDate);
    setSelectedFile(null);
    setFormErrors({});
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleDirectSubmit = async (paper: ExamPaper) => {
    setBanner(null);
    setBusyPaperId(paper.id);
    try {
      const submitted = await submitPaperForReview({
        id: paper.id,
        user,
        subject: paper.subject,
        examName: paper.examName,
        examDate: paper.examDate,
      });
      if (editingPaper?.id === paper.id) {
        resetForm();
      }
      refreshPapers();
      setBanner({
        tone: "success",
        message: `"${submitted.subject}" is now locked and submitted for Exam Controller approval.`,
      });
    } catch (err) {
      setBanner({
        tone: "error",
        message:
          err instanceof Error
            ? err.message
            : "Failed to submit draft paper.",
      });
    } finally {
      setBusyPaperId(null);
    }
  };

  const handleDeleteDraft = async (paper: ExamPaper) => {
    setBanner(null);
    setBusyPaperId(paper.id);
    try {
      await deleteDraftPaper(paper.id, user);
      if (editingPaper?.id === paper.id) {
        resetForm();
      }
      refreshPapers();
      setBanner({
        tone: "success",
        message: `Deleted draft "${paper.subject}".`,
      });
    } catch (err) {
      setBanner({
        tone: "error",
        message:
          err instanceof Error ? err.message : "Failed to delete draft paper.",
      });
    } finally {
      setBusyPaperId(null);
    }
  };

  const handleCopyHash = async (paper: ExamPaper) => {
    try {
      await navigator.clipboard.writeText(paper.sha256);
      setCopiedPaperId(paper.id);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedPaperId(null);
      }, 1800);
    } catch {
      setBanner({
        tone: "error",
        message: "Clipboard access was denied. Copy the SHA-256 value manually.",
      });
    }
  };

  const isEditing = Boolean(editingPaper);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--pg-text)]">
            My Question Papers
          </h1>
          <p className="mt-1 text-sm text-[var(--pg-muted)]">
            Prepare drafts, compute local SHA-256 fingerprints, and submit
            question papers for controller review.
          </p>
        </div>
        <Badge tone="primary">
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{papers.length} total papers</span>
        </Badge>
      </div>

      {banner && (
        <div
          role={banner.tone === "error" ? "alert" : "status"}
          className={`flex items-center justify-between gap-3 rounded-[12px] border px-4 py-3 text-sm ${
            banner.tone === "success"
              ? "border-[#22C55E]/35 bg-[#22C55E]/10 text-[#22C55E]"
              : "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#EF4444]"
          }`}
        >
          <div className="flex items-center gap-2.5">
            {banner.tone === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            aria-label="Dismiss message"
            className="rounded-[12px] p-1 opacity-80 transition-opacity hover:opacity-100 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      <div ref={formCardRef}>
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--pg-border)] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[#2563EB]/15 text-[#60A5FA]">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--pg-text)]">
                  {editingPaper
                    ? editingPaper.status === "Rejected"
                      ? `Re-upload & Fix Rejected Paper`
                      : `Edit Draft Paper`
                    : "Upload New Question Paper"}
                </h2>
                <p className="text-xs text-[var(--pg-muted)]">
                  {editingPaper
                    ? "Update metadata or replace the attached PDF, then save as draft or submit for review."
                    : "Only PDF files up to 5 MB are accepted. Drafts remain editable until submitted."}
                </p>
              </div>
            </div>

            {isEditing && (
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
                onClick={resetForm}
                disabled={pendingAction !== null}
              >
                Cancel Edit
              </Button>
            )}
          </div>

          {editingPaper?.status === "Rejected" &&
            editingPaper.rejectionReason && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-[12px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-4 py-3 text-xs text-[#EF4444]"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">Controller Rejection Reason</p>
                  <p className="mt-0.5 text-[var(--pg-text)]">
                    {editingPaper.rejectionReason}
                  </p>
                </div>
              </div>
            )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              label="Subject"
              placeholder="CS-601 · Operating Systems"
              value={subject}
              error={formErrors.subject}
              disabled={pendingAction !== null}
              onChange={(e) => {
                setSubject(e.target.value);
                if (formErrors.subject) {
                  setFormErrors((prev) => ({ ...prev, subject: undefined }));
                }
              }}
            />

            <Input
              label="Exam Name"
              placeholder="End Semester May 2026"
              value={examName}
              error={formErrors.examName}
              disabled={pendingAction !== null}
              onChange={(e) => {
                setExamName(e.target.value);
                if (formErrors.examName) {
                  setFormErrors((prev) => ({ ...prev, examName: undefined }));
                }
              }}
            />

            <Input
              label="Exam Date"
              type="date"
              value={examDate}
              error={formErrors.examDate}
              disabled={pendingAction !== null}
              onChange={(e) => {
                setExamDate(e.target.value);
                if (formErrors.examDate) {
                  setFormErrors((prev) => ({ ...prev, examDate: undefined }));
                }
              }}
            />
          </div>

          <PaperDropzone
            file={selectedFile}
            onFileSelect={(file) => {
              setSelectedFile(file);
              if (formErrors.file) {
                setFormErrors((prev) => ({ ...prev, file: undefined }));
              }
            }}
            existingFileName={editingPaper?.fileName}
            existingFileSize={editingPaper?.fileSize}
            existingSha256={editingPaper?.sha256}
            error={formErrors.file}
            disabled={pendingAction !== null}
          />

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--pg-border)] pt-4">
            {isEditing && (
              <Button
                variant="ghost"
                onClick={resetForm}
                disabled={pendingAction !== null}
              >
                Cancel Edit
              </Button>
            )}
            <Button
              variant="secondary"
              leftIcon={<Save className="h-4 w-4" aria-hidden="true" />}
              isLoading={pendingAction === "draft"}
              disabled={pendingAction !== null && pendingAction !== "draft"}
              onClick={() => handleSaveOrSubmit("draft")}
            >
              Save as Draft
            </Button>
            <Button
              variant="primary"
              leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
              isLoading={pendingAction === "submit"}
              disabled={pendingAction !== null && pendingAction !== "submit"}
              onClick={() => handleSaveOrSubmit("submit")}
            >
              Submit for Approval
            </Button>
          </div>
        </Card>
      </div>

      <Card padded={false} className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--pg-border)] px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-[var(--pg-text)]">
              My Papers
            </h2>
            <p className="text-xs text-[var(--pg-muted)]">
              Track review status, cryptographic fingerprints, and scheduled
              unlock windows.
            </p>
          </div>
        </div>

        {papers.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-[12px] bg-[var(--pg-surface-elevated)] text-[var(--pg-muted)]">
              <FileText className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[var(--pg-text)]">
              No question papers yet
            </p>
            <p className="mt-1 text-xs text-[var(--pg-muted)]">
              Upload your first PDF above to save a draft or submit it for
              approval.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--pg-border)] bg-[var(--pg-surface-elevated)]/60 text-xs uppercase tracking-wider text-[var(--pg-muted)]">
                  <th className="px-6 py-3.5 font-medium">Subject &amp; Exam</th>
                  <th className="px-4 py-3.5 font-medium">Exam Date</th>
                  <th className="px-4 py-3.5 font-medium">
                    File &amp; SHA-256 Fingerprint
                  </th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-6 py-3.5 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--pg-border)]">
                {papers.map((paper) => {
                  const isBusy = busyPaperId === paper.id;
                  const isCopied = copiedPaperId === paper.id;

                  return (
                    <tr
                      key={paper.id}
                      className="align-top transition-colors hover:bg-[var(--pg-surface-elevated)]/35"
                    >
                      <td className="px-6 py-4">
                        <p className="font-medium text-[var(--pg-text)]">
                          {paper.subject}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--pg-muted)]">
                          {paper.examName}
                        </p>
                        {paper.status === "Rejected" &&
                          paper.rejectionReason && (
                            <div className="mt-2.5 flex items-start gap-2 rounded-[12px] border border-[#EF4444]/35 bg-[#EF4444]/10 px-3 py-2 text-xs">
                              <AlertTriangle
                                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EF4444]"
                                aria-hidden="true"
                              />
                              <div>
                                <span className="font-semibold text-[#EF4444]">
                                  Rejection reason:{" "}
                                </span>
                                <span className="text-[var(--pg-text)]">
                                  {paper.rejectionReason}
                                </span>
                              </div>
                            </div>
                          )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-[var(--pg-text)]">
                        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--pg-muted)]">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{paper.examDate}</span>
                        </div>
                      </td>

                      <td className="px-4 py-4">
                        <p className="max-w-[240px] truncate text-xs font-medium text-[var(--pg-text)]">
                          {paper.fileName}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--pg-muted)]">
                          {formatBytes(paper.fileSize)}
                        </p>
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <code
                            title={paper.sha256}
                            className="rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--pg-muted)]"
                          >
                            {truncateHash(paper.sha256)}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopyHash(paper)}
                            aria-label={`Copy SHA-256 fingerprint for ${paper.subject}`}
                            className="inline-flex items-center gap-1 rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface-elevated)] px-2 py-0.5 text-[11px] font-medium text-[var(--pg-muted)] transition-colors hover:border-[#22D3EE]/50 hover:text-[var(--pg-text)] cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check
                                  className="h-3 w-3 text-[#22C55E]"
                                  aria-hidden="true"
                                />
                                <span className="text-[#22C55E]">Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" aria-hidden="true" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="space-y-1.5">
                          <Badge tone={getStatusBadgeTone(paper.status)}>
                            {paper.status}
                          </Badge>
                          {paper.status === "Approved" && paper.unlockAt && (
                            <div className="flex items-center gap-1 text-xs text-[var(--pg-muted)]">
                              <Clock className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
                              <span>
                                Unlocks {formatDateTime(paper.unlockAt)}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        {paper.status === "Draft" && (
                          <div className="inline-flex flex-wrap items-center justify-end gap-2">
                            <Button
                              variant="secondary"
                              size="sm"
                              leftIcon={
                                <Pencil
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              }
                              disabled={isBusy}
                              onClick={() => handleStartEdit(paper)}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={
                                <Send
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              }
                              isLoading={isBusy}
                              onClick={() => handleDirectSubmit(paper)}
                            >
                              Submit
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              leftIcon={
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              }
                              disabled={isBusy}
                              onClick={() => handleDeleteDraft(paper)}
                            >
                              Delete
                            </Button>
                          </div>
                        )}

                        {paper.status === "Submitted" && (
                          <span className="inline-flex items-center gap-1.5 rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--pg-muted)]">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Locked for review</span>
                          </span>
                        )}

                        {paper.status === "Approved" && (
                          <div className="inline-flex flex-col items-end gap-1">
                            <span className="inline-flex items-center gap-1.5 rounded-[12px] border border-[#22C55E]/30 bg-[#22C55E]/10 px-3 py-1.5 text-xs font-medium text-[#22C55E]">
                              <CheckCircle2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Approved · Vault Sealed</span>
                            </span>
                            {paper.unlockAt && (
                              <span className="text-[11px] text-[var(--pg-muted)]">
                                Unlock: {formatDateTime(paper.unlockAt)}
                              </span>
                            )}
                          </div>
                        )}

                        {paper.status === "Rejected" && (
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={
                              <RotateCcw
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            }
                            onClick={() => handleStartEdit(paper)}
                          >
                            Re-upload / Edit
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
