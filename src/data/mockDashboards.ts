import type { RoleDashboardConfig } from "../types/dashboard";
import type { RoleNavMap } from "../types/navigation";

export const ROLE_NAVIGATION: RoleNavMap = {
  student: [
    {
      id: "student-overview",
      label: "Dashboard",
      path: "/student",
      iconName: "LayoutDashboard",
      isPhase1: true,
    },
    {
      id: "student-admit-cards",
      label: "Exam Schedule",
      path: "/student/schedule",
      iconName: "CalendarClock",
      targetPhase: "Phase 2",
      comingSoonDescription:
        "View verified exam timetables, seating allocations, and tamper-evident hall tickets.",
    },
    {
      id: "student-results",
      label: "Published Marks",
      path: "/student/marks",
      iconName: "Award",
      targetPhase: "Phase 2",
      comingSoonDescription:
        "Inspect semester-wise verified marksheets, grade points, and signed result transcripts.",
    },
    {
      id: "student-reval",
      label: "Re-evaluation",
      path: "/student/reevaluation",
      iconName: "FileText",
      targetPhase: "Phase 3",
      comingSoonDescription:
        "Submit digital answer-script review requests and track moderation status in real time.",
    },
  ],
  faculty: [
    {
      id: "faculty-overview",
      label: "Dashboard",
      path: "/faculty",
      iconName: "LayoutDashboard",
      isPhase1: true,
    },
    {
      id: "faculty-papers",
      label: "Question Papers",
      path: "/faculty/papers",
      iconName: "FileLock2",
      isPhase1: true,
      targetPhase: "Phase 2",
      comingSoonDescription:
        "Draft, encrypt, and submit sealed question paper sets directly to the Examination Vault.",
    },
    {
      id: "faculty-marks",
      label: "Marks Entry",
      path: "/faculty/marks-entry",
      iconName: "PenSquare",
      targetPhase: "Phase 2",
      comingSoonDescription:
        "Record and digitally sign internal & end-semester marks with automated checksum validation.",
    },
    {
      id: "faculty-moderation",
      label: "Moderation Queue",
      path: "/faculty/moderation",
      iconName: "CheckSquare",
      targetPhase: "Phase 3",
      comingSoonDescription:
        "Review peer-moderated papers and resolve discrepancy flags raised by the Exam Cell.",
    },
  ],
  controller: [
    {
      id: "controller-overview",
      label: "Dashboard",
      path: "/controller",
      iconName: "LayoutDashboard",
      isPhase1: true,
    },
    {
      id: "controller-vault",
      label: "Sealed Paper Vault",
      path: "/controller/vault",
      iconName: "FileLock2",
      isPhase1: true,
      targetPhase: "Phase 2",
      comingSoonDescription:
        "Authorize timed key-release windows and monitor cryptographic custody of every question paper.",
    },
    {
      id: "controller-approvals",
      label: "Result Sign-off",
      path: "/controller/approvals",
      iconName: "CheckSquare",
      targetPhase: "Phase 2",
      comingSoonDescription:
        "Approve department-level marksheets and publish final verified results to the student portal.",
    },
    {
      id: "controller-alerts",
      label: "Integrity Alerts",
      path: "/controller/alerts",
      iconName: "ShieldAlert",
      targetPhase: "Phase 3",
      comingSoonDescription:
        "Investigate anomaly detections, late mark edits, and unauthorized decryption attempts.",
    },
  ],
  admin: [
    {
      id: "admin-overview",
      label: "Dashboard",
      path: "/admin",
      iconName: "LayoutDashboard",
      isPhase1: true,
    },
    {
      id: "admin-users",
      label: "User & Role Directory",
      path: "/admin/users",
      iconName: "Users",
      targetPhase: "Phase 2",
      comingSoonDescription:
        "Provision institutional accounts, assign strict RBAC policies, and manage 2FA enforcement.",
    },
    {
      id: "admin-audit",
      label: "Security Audit Logs",
      path: "/admin/audit-logs",
      iconName: "ScrollText",
      targetPhase: "Phase 2",
      comingSoonDescription:
        "Inspect immutable access trails, login OTP events, and session expiry records.",
    },
    {
      id: "admin-keys",
      label: "Key & Policy Settings",
      path: "/admin/settings",
      iconName: "KeyRound",
      targetPhase: "Phase 3",
      comingSoonDescription:
        "Configure institutional encryption policies, idle timeouts, and academic term parameters.",
    },
  ],
};

export const ROLE_DASHBOARDS: Record<RoleDashboardConfig["role"], RoleDashboardConfig> = {
  student: {
    role: "student",
    title: "Student Portal Overview",
    subtitle: "Academic Session 2026–27 · Semester VI · Verified Identity Active",
    securityBanner:
      "Your academic transcripts and hall tickets are protected under PaperGuard signed access.",
    phaseNote:
      "Phase 1 establishes verified 2FA access and role isolation. Detailed timetables and signed marksheets unlock in Phase 2.",
    cards: [
      {
        id: "stu-enrolled",
        label: "Registered Exam Papers",
        value: 6,
        caption: "All Semester VI core & elective subjects verified",
        badgeText: "Eligible",
        tone: "primary",
        iconName: "FileCheck2",
      },
      {
        id: "stu-published",
        label: "Published Results",
        value: 5,
        caption: "Semesters I–V digitally countersigned",
        badgeText: "Verified",
        tone: "success",
        iconName: "Award",
      },
      {
        id: "stu-attendance",
        label: "Attendance Standing",
        value: 92,
        suffix: "%",
        caption: "Above minimum 75% exam threshold",
        badgeText: "Clear",
        tone: "accent",
        iconName: "ShieldCheck",
      },
      {
        id: "stu-reval",
        label: "Pending Re-evaluations",
        value: 1,
        caption: "CS-504 script review queued with Exam Cell",
        badgeText: "In Review",
        tone: "warning",
        iconName: "Clock",
      },
    ],
  },
  faculty: {
    role: "faculty",
    title: "Faculty Workspace",
    subtitle: "Department of Computer Science · Question Setting & Grading",
    securityBanner:
      "All uploaded paper drafts and marks sheets require dual-factor verification before sealing.",
    phaseNote:
      "Phase 1 covers authenticated workspace access. Encrypted paper upload and marks entry modules launch in Phase 2.",
    cards: [
      {
        id: "fac-papers",
        label: "Assigned Question Sets",
        value: 4,
        caption: "2 sets sealed, 2 awaiting final encryption",
        badgeText: "Active",
        tone: "primary",
        iconName: "FileLock2",
      },
      {
        id: "fac-scripts",
        label: "Scripts Pending Evaluation",
        value: 48,
        caption: "Across CS-601 & CS-604 examination batches",
        badgeText: "Due in 4d",
        tone: "warning",
        iconName: "Clock",
      },
      {
        id: "fac-submitted",
        label: "Marks Batches Signed",
        value: 3,
        caption: "Cryptographic hash accepted by Controller",
        badgeText: "Sealed",
        tone: "success",
        iconName: "ClipboardCheck",
      },
      {
        id: "fac-alerts",
        label: "Moderation Notices",
        value: 1,
        caption: "Format verification note on Set B",
        badgeText: "Action Needed",
        tone: "accent",
        iconName: "AlertTriangle",
      },
    ],
  },
  controller: {
    role: "controller",
    title: "Controller Command Center",
    subtitle: "Office of Examination Cell · Custody & Result Release",
    securityBanner:
      "Zero-trust paper custody enabled. Unsealing requires Controller OTP verification.",
    phaseNote:
      "Phase 1 provides isolated Controller access. Timed vault key release and batch sign-off tools arrive in Phase 2.",
    cards: [
      {
        id: "coe-sessions",
        label: "Active Exam Sessions",
        value: 14,
        caption: "Scheduled across 6 engineering departments",
        badgeText: "On Track",
        tone: "primary",
        iconName: "Activity",
      },
      {
        id: "coe-vaulted",
        label: "Sealed Papers in Vault",
        value: 86,
        caption: "100% checksum verified prior to lock",
        badgeText: "Encrypted",
        tone: "success",
        iconName: "Lock",
      },
      {
        id: "coe-signoff",
        label: "Results Awaiting Sign-off",
        value: 9,
        caption: "Pending final Controller countersignature",
        badgeText: "Pending",
        tone: "warning",
        iconName: "CheckCircle2",
      },
      {
        id: "coe-anomalies",
        label: "Flagged Integrity Alerts",
        value: 2,
        caption: "Late marks edit variance above 5% threshold",
        badgeText: "Review",
        tone: "danger",
        iconName: "AlertTriangle",
      },
    ],
  },
  admin: {
    role: "admin",
    title: "System Administration",
    subtitle: "Institutional Security, RBAC & Portal Governance",
    securityBanner:
      "Role boundary enforcement and 5-minute idle session termination are active portal-wide.",
    phaseNote:
      "Phase 1 enforces strict role routing and session security. Full directory CRUD and audit stream export arrive in Phase 2.",
    cards: [
      {
        id: "adm-users",
        label: "Provisioned Portal Users",
        value: 1420,
        caption: "Students, faculty & examination officers",
        badgeText: "Active",
        tone: "primary",
        iconName: "Users",
      },
      {
        id: "adm-2fa",
        label: "2FA Compliance Rate",
        value: 100,
        suffix: "%",
        caption: "Mandatory 6-digit OTP enforced on login",
        badgeText: "Enforced",
        tone: "success",
        iconName: "ShieldCheck",
      },
      {
        id: "adm-depts",
        label: "Configured Departments",
        value: 8,
        caption: "Isolated academic units with RBAC rules",
        badgeText: "Synced",
        tone: "accent",
        iconName: "Building2",
      },
      {
        id: "adm-events",
        label: "Security Events (24h)",
        value: 3,
        caption: "Blocked cross-role URL navigation attempts",
        badgeText: "Monitored",
        tone: "warning",
        iconName: "AlertTriangle",
      },
    ],
  },
};
