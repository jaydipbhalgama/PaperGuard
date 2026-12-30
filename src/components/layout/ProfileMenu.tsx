import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, ShieldCheck, UserCircle2 } from "lucide-react";
import type { AuthUser } from "../../types/auth";
import { Badge } from "../ui/Badge";

interface ProfileMenuProps {
  user: AuthUser;
  onLogout: () => void;
}

export function ProfileMenu({ user, onLogout }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open profile menu"
        className="flex items-center gap-2.5 rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface-elevated)]/70 px-2.5 py-1.5 text-left transition-colors duration-150 hover:border-[var(--pg-border-strong)] cursor-pointer"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#2563EB] text-xs font-semibold text-white">
          {initials || <UserCircle2 className="h-4 w-4" />}
        </span>
        <div className="hidden sm:block leading-tight">
          <span className="block text-xs font-semibold text-[var(--pg-text)]">
            {user.name}
          </span>
          <span className="block text-[11px] text-[var(--pg-muted)]">
            {user.roleLabel}
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-[var(--pg-muted)] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 rounded-[12px] border border-[var(--pg-border-strong)] bg-[var(--pg-surface)] p-4 shadow-2xl z-30"
        >
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--pg-border)]">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--pg-text)]">
                {user.name}
              </p>
              <p className="truncate text-xs text-[var(--pg-muted)]">
                {user.email}
              </p>
            </div>
            <Badge tone="accent">{user.roleLabel}</Badge>
          </div>

          <dl className="py-3 space-y-1.5 text-xs border-b border-[var(--pg-border)]">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[var(--pg-muted)]">Institutional ID</dt>
              <dd className="font-mono font-medium text-[var(--pg-text)]">
                {user.code}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[var(--pg-muted)]">Unit</dt>
              <dd className="truncate text-right font-medium text-[var(--pg-text)]">
                {user.department}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-[var(--pg-muted)]">2FA Status</dt>
              <dd className="inline-flex items-center gap-1 font-medium text-[#22C55E]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Verified
              </dd>
            </div>
          </dl>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="mt-3 flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors duration-150 cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out of PaperGuard</span>
          </button>
        </div>
      )}
    </div>
  );
}
