import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type KeyboardEvent,
} from "react";
import {
  AlertCircle,
  FileText,
  Fingerprint,
  Loader2,
  UploadCloud,
  X,
} from "lucide-react";
import { computeSha256 } from "../../services/paperCrypto";

const MAX_PDF_BYTES = 5 * 1024 * 1024;

interface PaperDropzoneProps {
  file: File | null;
  onFileSelect: (file: File | null) => void;
  existingFileName?: string;
  existingFileSize?: number;
  existingSha256?: string;
  error?: string;
  disabled?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validatePdfFile(file: File): string | null {
  const isPdf =
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf");

  if (!isPdf) {
    return "Invalid file format. Only PDF (.pdf) documents are accepted.";
  }

  if (file.size === 0) {
    return "The selected PDF file is empty. Please choose a valid paper.";
  }

  if (file.size > MAX_PDF_BYTES) {
    return `File size (${formatBytes(file.size)}) exceeds the 5 MB maximum limit.`;
  }

  return null;
}

export function PaperDropzone({
  file,
  onFileSelect,
  existingFileName,
  existingFileSize,
  existingSha256,
  error,
  disabled = false,
}: PaperDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [computedHash, setComputedHash] = useState<string | null>(null);
  const [isHashing, setIsHashing] = useState(false);

  useEffect(() => {
    if (!file) {
      setComputedHash(null);
      setIsHashing(false);
      return;
    }

    let cancelled = false;
    setIsHashing(true);
    setComputedHash(null);

    computeSha256(file)
      .then((digest) => {
        if (!cancelled) {
          setComputedHash(digest);
          setIsHashing(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setValidationError("Unable to compute SHA-256 fingerprint for this file.");
          setIsHashing(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  const handleCandidateFile = (candidate: File | undefined) => {
    if (!candidate || disabled) return;

    const issue = validatePdfFile(candidate);
    if (issue) {
      setValidationError(issue);
      return;
    }

    setValidationError(null);
    onFileSelect(candidate);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleCandidateFile(e.target.files?.[0]);
    e.target.value = "";
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled && !isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;
    handleCandidateFile(e.dataTransfer.files?.[0]);
  };

  const openPicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPicker();
    }
  };

  const clearSelectedFile = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setValidationError(null);
    setComputedHash(null);
    onFileSelect(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const displayedError = validationError ?? error;
  const activeHash = file ? computedHash : existingSha256;
  const hasExisting = !file && Boolean(existingFileName);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[var(--pg-text)]">
          Question Paper PDF
        </span>
        <span className="text-xs text-[var(--pg-muted)]">
          PDF only · Max 5 MB
        </span>
      </div>

      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled}
        aria-label="Upload question paper PDF"
        onClick={openPicker}
        onKeyDown={handleKeyDown}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`group relative rounded-[12px] border-2 border-dashed p-5 transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
          disabled
            ? "cursor-not-allowed opacity-60 border-[var(--pg-border)] bg-[var(--pg-surface-elevated)]/40"
            : isDragging
            ? "cursor-copy border-[#22D3EE] bg-[#22D3EE]/10"
            : displayedError
            ? "cursor-pointer border-[#EF4444]/70 bg-[#EF4444]/5 hover:border-[#EF4444]"
            : "cursor-pointer border-[var(--pg-border-strong)] bg-[var(--pg-surface-elevated)]/50 hover:border-[#2563EB]/70 hover:bg-[var(--pg-surface-elevated)]"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          disabled={disabled}
          onChange={handleInputChange}
          className="hidden"
        />

        {file ? (
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#2563EB]/15 text-[#60A5FA]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--pg-text)]">
                    {file.name}
                  </p>
                  <p className="text-xs text-[var(--pg-muted)]">
                    {formatBytes(file.size)} · Ready for encryption &amp; upload
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={clearSelectedFile}
                disabled={disabled}
                aria-label="Remove selected PDF"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface)] text-[var(--pg-muted)] transition-colors hover:border-[#EF4444]/50 hover:text-[#EF4444] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface)] px-3 py-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--pg-muted)]">
                {isHashing ? (
                  <>
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin text-[#22D3EE]"
                      aria-hidden="true"
                    />
                    <span>Computing SHA-256 fingerprint…</span>
                  </>
                ) : (
                  <>
                    <Fingerprint
                      className="h-3.5 w-3.5 text-[#22D3EE]"
                      aria-hidden="true"
                    />
                    <span>SHA-256 Fingerprint</span>
                  </>
                )}
              </div>
              {activeHash && (
                <p className="mt-1 break-all font-mono text-xs text-[var(--pg-text)]">
                  {activeHash}
                </p>
              )}
            </div>
          </div>
        ) : hasExisting ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-[#22D3EE]/15 text-[#22D3EE]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--pg-text)]">
                    {existingFileName}
                  </p>
                  <p className="text-xs text-[var(--pg-muted)]">
                    {typeof existingFileSize === "number"
                      ? `${formatBytes(existingFileSize)} · `
                      : ""}
                    Current attached PDF · Drop or click to replace
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-[12px] border border-[var(--pg-border-strong)] bg-[var(--pg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--pg-text)]">
                <UploadCloud className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                Replace PDF
              </span>
            </div>

            {existingSha256 && (
              <div className="rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface)] px-3 py-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--pg-muted)]">
                  <Fingerprint
                    className="h-3.5 w-3.5 text-[#22D3EE]"
                    aria-hidden="true"
                  />
                  <span>Current SHA-256 Fingerprint</span>
                </div>
                <p className="mt-1 break-all font-mono text-xs text-[var(--pg-text)]">
                  {existingSha256}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-3 text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface)] text-[#60A5FA] transition-transform duration-200 group-hover:scale-105">
              <UploadCloud className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-medium text-[var(--pg-text)]">
              Drag &amp; drop your exam paper PDF here, or{" "}
              <span className="text-[#60A5FA] underline underline-offset-2">
                browse files
              </span>
            </p>
            <p className="mt-1 text-xs text-[var(--pg-muted)]">
              Strict PDF validation · SHA-256 integrity hash computed locally
            </p>
          </div>
        )}
      </div>

      {displayedError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-[12px] border border-[#EF4444]/40 bg-[#EF4444]/10 px-3 py-2 text-xs font-medium text-[#EF4444]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{displayedError}</span>
        </div>
      )}
    </div>
  );
}
