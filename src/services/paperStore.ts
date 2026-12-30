import type { AuthUser } from "../types/auth";
import type { ExamPaper } from "../types/papers";
import { appendActivityLog } from "./activityLogStore";
import { computeSha256 } from "./paperCrypto";
import {
  createMockPdfBlob,
  deletePaperFile,
  getPaperFile,
  savePaperFile,
} from "./paperFileDb";

const PAPERS_STORAGE_KEY = "paperguard.papers.v1";

function createSeedPapers(): ExamPaper[] {
  const now = Date.now();
  const hourMs = 60 * 60 * 1000;
  const dayMs = 24 * hourMs;

  const isoAt = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  const dateAt = (offsetDays: number) =>
    new Date(now + offsetDays * dayMs).toISOString().slice(0, 10);

  return [
    {
      id: "paper-seed-01",
      facultyId: "usr-faculty-01",
      facultyName: "Dr. Priya Nair",
      subject: "CS301 · Operating Systems",
      examName: "End-Semester Theory Examination",
      examDate: dateAt(10),
      fileName: "CS301_Operating_Systems_EndSem_Draft.pdf",
      fileSize: 248320,
      sha256:
        "3a7bd3e2360a3d29eea436fcfb7e44c735d117c42d1c1835420b6b9942dd4f1b",
      status: "Draft",
      createdAt: isoAt(-4 * hourMs),
      updatedAt: isoAt(-1 * hourMs),
    },
    {
      id: "paper-seed-02",
      facultyId: "usr-faculty-01",
      facultyName: "Dr. Priya Nair",
      subject: "CS402 · Computer Networks",
      examName: "End-Semester Theory Examination",
      examDate: dateAt(6),
      fileName: "CS402_Computer_Networks_EndSem.pdf",
      fileSize: 312450,
      sha256:
        "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
      status: "Submitted",
      createdAt: isoAt(-18 * hourMs),
      updatedAt: isoAt(-3 * hourMs),
      submittedAt: isoAt(-3 * hourMs),
    },
    {
      id: "paper-seed-03",
      facultyId: "usr-faculty-01",
      facultyName: "Dr. Priya Nair",
      subject: "CS304 · Database Management Systems",
      examName: "Mid-Semester Assessment",
      examDate: dateAt(1),
      fileName: "CS304_DBMS_MidSem_Final.pdf",
      fileSize: 421888,
      sha256:
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      status: "Approved",
      unlockAt: isoAt(2 * hourMs),
      createdAt: isoAt(-48 * hourMs),
      updatedAt: isoAt(-6 * hourMs),
      submittedAt: isoAt(-24 * hourMs),
      reviewedAt: isoAt(-6 * hourMs),
      reviewedBy: "Prof. Vikram Rao",
    },
    {
      id: "paper-seed-04",
      facultyId: "usr-faculty-01",
      facultyName: "Dr. Priya Nair",
      subject: "CS405 · Compiler Design",
      examName: "Mid-Semester Assessment",
      examDate: dateAt(4),
      fileName: "CS405_Compiler_Design_MidSem.pdf",
      fileSize: 198656,
      sha256:
        "4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a",
      status: "Rejected",
      rejectionReason:
        "Question 4(b) covers code optimization topics from Unit 5, which is excluded from the Mid-Semester syllabus. Please replace and resubmit.",
      createdAt: isoAt(-72 * hourMs),
      updatedAt: isoAt(-12 * hourMs),
      submittedAt: isoAt(-36 * hourMs),
      reviewedAt: isoAt(-12 * hourMs),
      reviewedBy: "Prof. Vikram Rao",
    },
  ];
}

function loadPapers(): ExamPaper[] {
  const raw = localStorage.getItem(PAPERS_STORAGE_KEY);
  if (raw === null) {
    const seeded = createSeedPapers();
    localStorage.setItem(PAPERS_STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const seeded = createSeedPapers();
      localStorage.setItem(PAPERS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed as ExamPaper[];
  } catch {
    const seeded = createSeedPapers();
    localStorage.setItem(PAPERS_STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
}

function savePapers(papers: ExamPaper[]): void {
  localStorage.setItem(PAPERS_STORAGE_KEY, JSON.stringify(papers));
}

function sortByUpdatedDesc(papers: ExamPaper[]): ExamPaper[] {
  return [...papers].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

function generatePaperId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return `paper-${globalThis.crypto.randomUUID()}`;
  }
  return `paper-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function validatePaperMetadata(
  subject: string,
  examName: string,
  examDate: string
): { subject: string; examName: string; examDate: string } {
  const trimmedSubject = subject.trim();
  const trimmedExamName = examName.trim();
  const trimmedExamDate = examDate.trim();

  if (!trimmedSubject) {
    throw new Error("Subject is required.");
  }
  if (!trimmedExamName) {
    throw new Error("Exam name is required.");
  }
  if (!trimmedExamDate) {
    throw new Error("Exam date is required.");
  }

  return {
    subject: trimmedSubject,
    examName: trimmedExamName,
    examDate: trimmedExamDate,
  };
}

function assertFacultyUser(user: AuthUser): void {
  if (user.role !== "faculty") {
    throw new Error("Only faculty members can manage question paper drafts.");
  }
}

function assertControllerUser(user: AuthUser): void {
  if (user.role !== "controller") {
    throw new Error("Only the Exam Controller can review question papers.");
  }
}

export function getPapersForFaculty(facultyId: string): ExamPaper[] {
  return sortByUpdatedDesc(
    loadPapers().filter((paper) => paper.facultyId === facultyId)
  );
}

export function getPapersForController(): ExamPaper[] {
  return sortByUpdatedDesc(
    loadPapers().filter((paper) => paper.status !== "Draft")
  );
}

export async function saveDraftPaper(params: {
  id?: string;
  user: AuthUser;
  subject: string;
  examName: string;
  examDate: string;
  file?: File;
}): Promise<ExamPaper> {
  assertFacultyUser(params.user);
  const { subject, examName, examDate } = validatePaperMetadata(
    params.subject,
    params.examName,
    params.examDate
  );

  const papers = loadPapers();
  const nowIso = new Date().toISOString();

  if (params.id) {
    const index = papers.findIndex((paper) => paper.id === params.id);
    if (index === -1) {
      throw new Error("Question paper not found.");
    }

    const existing = papers[index];
    if (existing.facultyId !== params.user.id) {
      throw new Error("You do not have permission to edit this paper.");
    }
    if (existing.status !== "Draft" && existing.status !== "Rejected") {
      throw new Error("Only Draft or Rejected papers can be edited.");
    }

    let fileName = existing.fileName;
    let fileSize = existing.fileSize;
    let sha256 = existing.sha256;

    if (params.file) {
      sha256 = await computeSha256(params.file);
      await savePaperFile(existing.id, params.file);
      fileName = params.file.name;
      fileSize = params.file.size;
    }

    const wasRejected = existing.status === "Rejected";
    const updated: ExamPaper = {
      ...existing,
      subject,
      examName,
      examDate,
      fileName,
      fileSize,
      sha256,
      status: "Draft",
      rejectionReason: undefined,
      updatedAt: nowIso,
    };

    papers[index] = updated;
    savePapers(papers);

    appendActivityLog({
      userId: params.user.id,
      userName: params.user.name,
      userRole: params.user.role,
      action: wasRejected ? "paper.reopened_draft" : "paper.draft_updated",
      targetId: updated.id,
      targetTitle: `${updated.subject} — ${updated.examName}`,
      details: params.file
        ? `Updated draft with new PDF (${updated.fileName})`
        : "Updated draft metadata",
    });

    return updated;
  }

  if (!params.file) {
    throw new Error("A PDF file is required when creating a new draft paper.");
  }

  const newId = generatePaperId();
  const sha256 = await computeSha256(params.file);
  await savePaperFile(newId, params.file);

  const created: ExamPaper = {
    id: newId,
    facultyId: params.user.id,
    facultyName: params.user.name,
    subject,
    examName,
    examDate,
    fileName: params.file.name,
    fileSize: params.file.size,
    sha256,
    status: "Draft",
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  papers.push(created);
  savePapers(papers);

  appendActivityLog({
    userId: params.user.id,
    userName: params.user.name,
    userRole: params.user.role,
    action: "paper.draft_created",
    targetId: created.id,
    targetTitle: `${created.subject} — ${created.examName}`,
    details: `Saved draft PDF (${created.fileName})`,
  });

  return created;
}

export async function submitPaperForReview(params: {
  id?: string;
  user: AuthUser;
  subject: string;
  examName: string;
  examDate: string;
  file?: File;
}): Promise<ExamPaper> {
  assertFacultyUser(params.user);
  const { subject, examName, examDate } = validatePaperMetadata(
    params.subject,
    params.examName,
    params.examDate
  );

  const papers = loadPapers();
  const nowIso = new Date().toISOString();

  if (params.id) {
    const index = papers.findIndex((paper) => paper.id === params.id);
    if (index === -1) {
      throw new Error("Question paper not found.");
    }

    const existing = papers[index];
    if (existing.facultyId !== params.user.id) {
      throw new Error("You do not have permission to submit this paper.");
    }
    if (existing.status !== "Draft" && existing.status !== "Rejected") {
      throw new Error("Only Draft or Rejected papers can be submitted.");
    }

    let fileName = existing.fileName;
    let fileSize = existing.fileSize;
    let sha256 = existing.sha256;

    if (params.file) {
      sha256 = await computeSha256(params.file);
      await savePaperFile(existing.id, params.file);
      fileName = params.file.name;
      fileSize = params.file.size;
    }

    const updated: ExamPaper = {
      ...existing,
      subject,
      examName,
      examDate,
      fileName,
      fileSize,
      sha256,
      status: "Submitted",
      rejectionReason: undefined,
      unlockAt: undefined,
      reviewedAt: undefined,
      reviewedBy: undefined,
      submittedAt: nowIso,
      updatedAt: nowIso,
    };

    papers[index] = updated;
    savePapers(papers);

    appendActivityLog({
      userId: params.user.id,
      userName: params.user.name,
      userRole: params.user.role,
      action: "paper.submitted",
      targetId: updated.id,
      targetTitle: `${updated.subject} — ${updated.examName}`,
      details: `Submitted for controller review (${updated.fileName})`,
    });

    return updated;
  }

  if (!params.file) {
    throw new Error("A PDF file is required to submit a new question paper.");
  }

  const newId = generatePaperId();
  const sha256 = await computeSha256(params.file);
  await savePaperFile(newId, params.file);

  const created: ExamPaper = {
    id: newId,
    facultyId: params.user.id,
    facultyName: params.user.name,
    subject,
    examName,
    examDate,
    fileName: params.file.name,
    fileSize: params.file.size,
    sha256,
    status: "Submitted",
    createdAt: nowIso,
    updatedAt: nowIso,
    submittedAt: nowIso,
  };

  papers.push(created);
  savePapers(papers);

  appendActivityLog({
    userId: params.user.id,
    userName: params.user.name,
    userRole: params.user.role,
    action: "paper.submitted",
    targetId: created.id,
    targetTitle: `${created.subject} — ${created.examName}`,
    details: `Submitted new paper for controller review (${created.fileName})`,
  });

  return created;
}

export async function deleteDraftPaper(
  paperId: string,
  user: AuthUser
): Promise<void> {
  assertFacultyUser(user);

  const papers = loadPapers();
  const index = papers.findIndex((paper) => paper.id === paperId);
  if (index === -1) {
    throw new Error("Question paper not found.");
  }

  const target = papers[index];
  if (target.facultyId !== user.id) {
    throw new Error("You do not have permission to delete this draft.");
  }
  if (target.status !== "Draft") {
    throw new Error("Only Draft papers can be deleted.");
  }

  const nextPapers = papers.filter((paper) => paper.id !== paperId);
  savePapers(nextPapers);

  await deletePaperFile(paperId);

  appendActivityLog({
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "paper.draft_deleted",
    targetId: target.id,
    targetTitle: `${target.subject} — ${target.examName}`,
    details: `Deleted draft (${target.fileName})`,
  });
}

export function approvePaper(
  paperId: string,
  unlockAtIso: string,
  controller: AuthUser
): ExamPaper {
  assertControllerUser(controller);

  const trimmedUnlock = unlockAtIso.trim();
  const unlockDate = new Date(trimmedUnlock);
  if (!trimmedUnlock || Number.isNaN(unlockDate.getTime())) {
    throw new Error("A valid unlock date and time is required.");
  }

  const papers = loadPapers();
  const index = papers.findIndex((paper) => paper.id === paperId);
  if (index === -1) {
    throw new Error("Question paper not found.");
  }

  const existing = papers[index];
  if (existing.status !== "Submitted") {
    throw new Error("Only Submitted papers can be approved.");
  }

  const nowIso = new Date().toISOString();
  const normalizedUnlockAt = unlockDate.toISOString();

  const updated: ExamPaper = {
    ...existing,
    status: "Approved",
    unlockAt: normalizedUnlockAt,
    rejectionReason: undefined,
    reviewedAt: nowIso,
    reviewedBy: controller.name,
    updatedAt: nowIso,
  };

  papers[index] = updated;
  savePapers(papers);

  appendActivityLog({
    userId: controller.id,
    userName: controller.name,
    userRole: controller.role,
    action: "paper.approved",
    targetId: updated.id,
    targetTitle: `${updated.subject} — ${updated.examName}`,
    details: `Approved and time-locked until ${normalizedUnlockAt}`,
  });

  return updated;
}

export function rejectPaper(
  paperId: string,
  reason: string,
  controller: AuthUser
): ExamPaper {
  assertControllerUser(controller);

  const trimmedReason = reason.trim();
  if (!trimmedReason) {
    throw new Error("A rejection reason is required.");
  }

  const papers = loadPapers();
  const index = papers.findIndex((paper) => paper.id === paperId);
  if (index === -1) {
    throw new Error("Question paper not found.");
  }

  const existing = papers[index];
  if (existing.status !== "Submitted") {
    throw new Error("Only Submitted papers can be rejected.");
  }

  const nowIso = new Date().toISOString();

  const updated: ExamPaper = {
    ...existing,
    status: "Rejected",
    rejectionReason: trimmedReason,
    unlockAt: undefined,
    reviewedAt: nowIso,
    reviewedBy: controller.name,
    updatedAt: nowIso,
  };

  papers[index] = updated;
  savePapers(papers);

  appendActivityLog({
    userId: controller.id,
    userName: controller.name,
    userRole: controller.role,
    action: "paper.rejected",
    targetId: updated.id,
    targetTitle: `${updated.subject} — ${updated.examName}`,
    details: trimmedReason,
  });

  return updated;
}

export async function getPaperBlobOrMock(paper: ExamPaper): Promise<Blob> {
  try {
    const stored = await getPaperFile(paper.id);
    if (stored) {
      return stored;
    }
  } catch {
    // Fall back to deterministic mock PDF if IndexedDB is unavailable or empty.
  }

  return createMockPdfBlob(
    `${paper.subject} - ${paper.examName}`,
    `Faculty: ${paper.facultyName} | Exam Date: ${paper.examDate} | SHA-256: ${paper.sha256.slice(0, 16)}...`
  );
}
