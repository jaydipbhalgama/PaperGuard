export type StatTone = "primary" | "accent" | "success" | "warning" | "danger";

export interface StatCardData {
  id: string;
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  caption: string;
  badgeText: string;
  tone: StatTone;
  iconName:
    | "FileCheck2"
    | "ShieldCheck"
    | "Clock"
    | "Award"
    | "FileLock2"
    | "ClipboardCheck"
    | "AlertTriangle"
    | "Users"
    | "Lock"
    | "CheckCircle2"
    | "Building2"
    | "Activity";
}

export interface RoleDashboardConfig {
  role: "student" | "faculty" | "controller" | "admin";
  title: string;
  subtitle: string;
  securityBanner: string;
  cards: StatCardData[];
  phaseNote: string;
}
