import type { UserRole } from "./auth";

export interface NavItem {
  id: string;
  label: string;
  path: string;
  iconName:
    | "LayoutDashboard"
    | "FileText"
    | "Award"
    | "CalendarClock"
    | "ShieldAlert"
    | "FileLock2"
    | "PenSquare"
    | "CheckSquare"
    | "Users"
    | "Settings"
    | "ScrollText"
    | "KeyRound";
  isPhase1?: boolean;
  comingSoonDescription?: string;
  targetPhase?: string;
}

export type RoleNavMap = Record<UserRole, NavItem[]>;
