import type { UserRole } from "./auth";

export type PaperStatus = "Draft" | "Submitted" | "Approved" | "Rejected";

export interface ExamPaper {
  id: string;
  facultyId: string;
  facultyName: string;
  subject: string;
  examName: string;
  examDate: string;
  fileName: string;
  fileSize: number;
  sha256: string;
  status: PaperStatus;
  rejectionReason?: string;
  unlockAt?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface ActivityLogEntry {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  targetId: string;
  targetTitle: string;
  details?: string;
  timestamp: string;
}
