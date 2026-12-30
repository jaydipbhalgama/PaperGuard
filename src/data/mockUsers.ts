import type { MockAccountRecord, UserRole } from "../types/auth";

export const DEMO_PASSWORD = "Demo@123";
export const DEMO_OTP = "123456";

export const MOCK_USERS: MockAccountRecord[] = [
  {
    id: "usr-student-01",
    email: "student@paperguard.test",
    code: "STU-2026-104",
    name: "Aarav Mehta",
    role: "student",
    roleLabel: "Student",
    department: "B.Tech Computer Science",
    password: DEMO_PASSWORD,
    otp: DEMO_OTP,
  },
  {
    id: "usr-faculty-01",
    email: "faculty@paperguard.test",
    code: "FAC-2026-019",
    name: "Dr. Priya Nair",
    role: "faculty",
    roleLabel: "Faculty",
    department: "Department of Computer Science",
    password: DEMO_PASSWORD,
    otp: DEMO_OTP,
  },
  {
    id: "usr-controller-01",
    email: "controller@paperguard.test",
    code: "COE-2026-003",
    name: "Prof. Vikram Rao",
    role: "controller",
    roleLabel: "Exam Controller",
    department: "Office of Examination Cell",
    password: DEMO_PASSWORD,
    otp: DEMO_OTP,
  },
  {
    id: "usr-admin-01",
    email: "admin@paperguard.test",
    code: "ADM-2026-001",
    name: "Neha Kulkarni",
    role: "admin",
    roleLabel: "System Admin",
    department: "IT & Academic Governance",
    password: DEMO_PASSWORD,
    otp: DEMO_OTP,
  },
];

export const ROLE_HOME_PATHS: Record<UserRole, string> = {
  student: "/student",
  faculty: "/faculty",
  controller: "/controller",
  admin: "/admin",
};
