const DB_NAME = "paperguard_files_v1";
const DB_VERSION = 1;
const STORE_NAME = "paper_files";

function openPaperFilesDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is unavailable in this browser environment."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error ?? new Error("Failed to open IndexedDB."));
    };
  });
}

function runStoreTransaction<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openPaperFilesDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const request = operation(store);

        let result: T;
        let hasResult = false;

        request.onsuccess = () => {
          result = request.result;
          hasResult = true;
        };

        request.onerror = () => {
          reject(request.error ?? new Error("IndexedDB request failed."));
        };

        tx.oncomplete = () => {
          db.close();
          resolve(hasResult ? result : (undefined as T));
        };

        tx.onerror = () => {
          db.close();
          reject(tx.error ?? new Error("IndexedDB transaction failed."));
        };

        tx.onabort = () => {
          db.close();
          reject(tx.error ?? new Error("IndexedDB transaction aborted."));
        };
      })
  );
}

export async function savePaperFile(paperId: string, file: Blob): Promise<void> {
  await runStoreTransaction("readwrite", (store) => store.put(file, paperId));
}

export async function getPaperFile(paperId: string): Promise<Blob | null> {
  const result = await runStoreTransaction<unknown>("readonly", (store) =>
    store.get(paperId)
  );
  return result instanceof Blob ? result : null;
}

export async function deletePaperFile(paperId: string): Promise<void> {
  await runStoreTransaction("readwrite", (store) => store.delete(paperId));
}

function sanitizePdfText(value: string): string {
  return value
    .replace(/[^\x20-\x7E]/g, " ")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .trim();
}

export function createMockPdfBlob(title: string, subtitle: string): Blob {
  const safeTitle = sanitizePdfText(title || "PaperGuard Question Paper");
  const safeSubtitle = sanitizePdfText(
    subtitle || "Protected Examination Document"
  );

  const contentLines = [
    "BT",
    "/F1 18 Tf",
    "56 720 Td",
    "(PaperGuard Examination Vault) Tj",
    "0 -30 Td",
    "/F1 13 Tf",
    `(${safeTitle}) Tj`,
    "0 -22 Td",
    "/F1 10 Tf",
    `(${safeSubtitle}) Tj`,
    "0 -32 Td",
    "(Section A: Answer all questions. Maximum Marks: 100 | Duration: 3 Hours) Tj",
    "0 -20 Td",
    "(1. Explain core architectural trade-offs and verify correctness invariants.) Tj",
    "0 -18 Td",
    "(2. Analyze time and space complexity for the proposed algorithm.) Tj",
    "ET",
  ].join("\n");

  const encoder = new TextEncoder();
  const contentByteLength = encoder.encode(contentLines).length;

  const header = "%PDF-1.4\n";
  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${contentByteLength} >>\nstream\n${contentLines}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  const offsets: number[] = [];
  let cursor = encoder.encode(header).length;

  for (const obj of objects) {
    offsets.push(cursor);
    cursor += encoder.encode(obj).length;
  }

  const xrefOffset = cursor;
  const xrefRows = [
    "xref",
    `0 ${objects.length + 1}`,
    "0000000000 65535 f ",
    ...offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n `),
  ];

  const trailer = [
    "trailer",
    `<< /Size ${objects.length + 1} /Root 1 0 R >>`,
    "startxref",
    String(xrefOffset),
    "%%EOF",
    "",
  ];

  const pdfSource =
    header + objects.join("") + xrefRows.join("\n") + "\n" + trailer.join("\n");

  return new Blob([encoder.encode(pdfSource)], { type: "application/pdf" });
}
