import { motion } from "framer-motion";
import { LockKeyhole, ShieldCheck, CheckCircle2 } from "lucide-react";
import { PaperGuardLogo } from "../ui/PaperGuardLogo";

const PILLARS = [
  "Role-isolated academic & examination workspaces",
  "Two-factor OTP verification on every sign-in",
  "Automatic session lock after 5 minutes idle",
];

export function AuthBrandPanel() {
  return (
    <aside
      aria-label="PaperGuard security overview"
      className="relative hidden lg:flex lg:w-[46%] xl:w-[48%] flex-col justify-between overflow-hidden bg-[#080E1A] p-10 xl:p-14 text-[#F1F5F9] border-r border-slate-800/70"
    >
      {/* Subtle animated grid & radial backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(37, 99, 235, 0.28), transparent 45%), radial-gradient(circle at 80% 78%, rgba(34, 211, 238, 0.18), transparent 45%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #94A3B8 1px, transparent 1px), linear-gradient(to bottom, #94A3B8 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.35, scale: 0.96 }}
        animate={{ opacity: [0.35, 0.55, 0.35], scale: [0.96, 1.03, 0.96] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-[#2563EB]/20 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.25, scale: 1 }}
        animate={{ opacity: [0.25, 0.45, 0.25], scale: [1, 1.05, 1] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-[#22D3EE]/15 blur-3xl"
      />

      {/* Top brand mark */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="inline-flex items-center gap-3">
          <div className="h-11 w-11 rounded-[12px] bg-gradient-to-br from-[#2563EB] to-[#22D3EE] flex items-center justify-center text-white shadow-lg shadow-[#2563EB]/30">
            <ShieldCheck className="h-6 w-6" strokeWidth={2.2} />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-white">
              Paper<span className="text-[#22D3EE]">Guard</span>
            </span>
            <span className="block text-xs text-slate-400">
              Examination Custody Portal
            </span>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3 py-1 text-xs font-medium text-[#22D3EE]">
          <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
          Phase 1 · Zero-Trust Auth
        </span>
      </div>

      {/* Center hero statement */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: "easeOut" }}
        className="relative z-10 my-auto py-10 max-w-md space-y-6"
      >
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-[12px] border border-slate-700/80 bg-[#131C31]/90 shadow-xl">
          <PaperGuardLogo size="lg" showText={false} />
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl xl:text-4xl font-bold tracking-tight text-white leading-tight">
            Every paper protected.{" "}
            <span className="text-[#22D3EE]">Every mark accounted for.</span>
          </h1>
          <p className="text-sm xl:text-base text-slate-300 leading-relaxed">
            A unified, tamper-evident portal connecting Students, Faculty,
            Examination Controllers, and System Administrators under strict
            access boundaries.
          </p>
        </div>

        <ul className="space-y-3 pt-2">
          {PILLARS.map((item) => (
            <li
              key={item}
              className="flex items-start gap-2.5 text-sm text-slate-300"
            >
              <CheckCircle2
                className="h-4 w-4 text-[#22C55E] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </motion.div>

      {/* Footer note */}
      <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-5">
        <span>Academic Integrity &amp; Exam Security Suite</span>
        <span>TLS-Grade Mock Session</span>
      </div>
    </aside>
  );
}
