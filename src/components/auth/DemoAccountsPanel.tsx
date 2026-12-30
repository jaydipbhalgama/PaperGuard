import { useState } from "react";
import { ChevronDown, ChevronUp, KeyRound, Sparkles } from "lucide-react";
import { DEMO_OTP, DEMO_PASSWORD, MOCK_USERS } from "../../data/mockUsers";

interface DemoAccountsPanelProps {
  onSelectAccount: (email: string, password: string) => void;
}

export function DemoAccountsPanel({ onSelectAccount }: DemoAccountsPanelProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="rounded-[12px] border border-[var(--pg-border)] bg-[var(--pg-surface-elevated)]/70 p-3.5">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="flex w-full items-center justify-between text-left cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#22D3EE]" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--pg-text)]">
            Demo accounts
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[var(--pg-muted)]">
          <span>Click any role to fill</span>
          {expanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="mt-3 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {MOCK_USERS.map((account) => (
              <button
                key={account.id}
                type="button"
                onClick={() => onSelectAccount(account.email, DEMO_PASSWORD)}
                className="group flex flex-col items-start rounded-[10px] border border-[var(--pg-border)] bg-[var(--pg-surface)] px-3 py-2 text-left transition-all duration-150 hover:border-[#2563EB] hover:bg-[#2563EB]/5 cursor-pointer"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--pg-text)] group-hover:text-[#2563EB]">
                    {account.roleLabel}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--pg-muted)]">
                    {account.code}
                  </span>
                </div>
                <span className="mt-0.5 w-full truncate text-[11px] text-[var(--pg-muted)]">
                  {account.email}
                </span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--pg-border)] pt-2.5 text-[11px] text-[var(--pg-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
              Password:{" "}
              <code className="rounded bg-[var(--pg-surface)] px-1.5 py-0.5 font-mono text-[var(--pg-text)] border border-[var(--pg-border)]">
                {DEMO_PASSWORD}
              </code>
            </span>
            <span>
              OTP:{" "}
              <code className="rounded bg-[var(--pg-surface)] px-1.5 py-0.5 font-mono text-[var(--pg-text)] border border-[var(--pg-border)]">
                {DEMO_OTP}
              </code>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
