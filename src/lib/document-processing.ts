import { DocumentRole, DocumentStatus, ProcessedDocument, DocumentPassage } from "./types";

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  wordCount: number;
  method: "pdf-text" | "ocr";
  requiresOcr: boolean;
  status: "success" | "ocr_completed" | "insufficient_content" | "empty" | "unsupported" | "error";
  error?: string;
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB limit

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "DOCX",
  "text/plain": "TXT",
  "text/markdown": "MD",
  "text/x-markdown": "MD",
};

const ALLOWED_EXTENSIONS = [".pdf", ".docx", ".txt", ".md"];

export function validateDocumentFile(file: File | { name: string; size: number; type: string }): FileValidationResult {
  const extension = "." + file.name.split(".").pop()?.toLowerCase();

  if (!ALLOWED_EXTENSIONS.includes(extension) && !ALLOWED_MIME_TYPES[file.type]) {
    return {
      valid: false,
      error: `Unsupported file format (${extension || file.type}). Please upload a PDF, DOCX, TXT, or MD file.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `File size exceeds the 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).`,
    };
  }

  return { valid: true };
}

export function validatePdfSignature(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  return buffer.slice(0, 5).toString("ascii").startsWith("%PDF-");
}

export function normalizeDocumentText(rawText: string): string {
  if (!rawText) return "";
  return rawText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function countWords(text: string): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function chunkDocumentText(
  docId: string,
  docName: string,
  docRole: DocumentRole,
  text: string,
  maxWordsPerChunk: number = 250,
  overlapWords: number = 30
): DocumentPassage[] {
  const normalized = normalizeDocumentText(text);
  const words = normalized.split(/\s+/).filter(Boolean);

  if (words.length === 0) return [];

  const passages: DocumentPassage[] = [];
  let index = 0;
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + maxWordsPerChunk, words.length);
    const chunkWords = words.slice(start, end);
    const passageContent = chunkWords.join(" ");

    passages.push({
      id: `${docId}_p_${index}`,
      docId,
      docName,
      docRole,
      content: passageContent,
      passageIndex: index,
    });

    index++;
    start += maxWordsPerChunk - overlapWords;
    if (start >= words.length || end === words.length) break;
  }

  return passages;
}

/**
 * Runs client-safe OCR on PDF pages using PDFParse getScreenshot and Tesseract.js.
 * Capped to maxPages (default 5) and includes timeout safeguards.
 */
export async function performOcrOnPdf(
  buffer: Buffer,
  options: { maxPages?: number; timeoutMs?: number } = {}
): Promise<{ text: string; pageCount: number; error?: string }> {
  const maxPages = options.maxPages || 5;
  const timeoutMs = options.timeoutMs || 25000;

  let worker: any = null;
  let parser: any = null;

  try {
    const { PDFParse } = await import("pdf-parse");
    const { createWorker } = await import("tesseract.js");

    parser = new PDFParse({ data: buffer });
    let totalPages = 1;
    try {
      const info = await parser.getText();
      totalPages = info.total || 1;
    } catch {
      totalPages = 1;
    }

    const pagesToProcess = Math.min(totalPages, maxPages);
    worker = await createWorker("eng");

    const pageTexts: string[] = [];

    const ocrTask = (async () => {
      for (let pageNum = 1; pageNum <= pagesToProcess; pageNum++) {
        try {
          const shot = await parser.getScreenshot({ page: pageNum });
          if (shot.pages && shot.pages[0] && shot.pages[0].data) {
            const pageBuffer = Buffer.from(shot.pages[0].data);
            const recognized = await worker.recognize(pageBuffer);
            const text = recognized.data?.text || "";
            if (text.trim()) {
              pageTexts.push(text.trim());
            }
          }
        } catch (pageErr: any) {
          console.warn(`OCR warning on page ${pageNum}:`, pageErr?.message);
        }
      }
    })();

    const timeoutTask = new Promise((_, reject) =>
      setTimeout(() => reject(new Error(`OCR processing timed out after ${timeoutMs / 1000}s`)), timeoutMs)
    );

    await Promise.race([ocrTask, timeoutTask]);

    return {
      text: pageTexts.join("\n\n"),
      pageCount: totalPages,
    };
  } catch (err: any) {
    console.error("OCR execution failed:", err);
    return {
      text: "",
      pageCount: 0,
      error: err?.message || "Failed to perform OCR on PDF document.",
    };
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch {}
    }
    if (parser) {
      try {
        await parser.destroy();
      } catch {}
    }
  }
}

/**
 * Extracts text from a PDF buffer.
 * First uses high-speed direct text parsing. If the document has insufficient text (< 15 words)
 * or appears to be scanned, seamlessly executes OCR fallback.
 */
export async function extractTextFromPdf(
  buffer: Buffer,
  options: { maxOcrPages?: number; forceOcr?: boolean; ocrTimeoutMs?: number } = {}
): Promise<PdfExtractionResult> {
  // 1. Signature validation
  if (!validatePdfSignature(buffer)) {
    return {
      text: "",
      pageCount: 0,
      wordCount: 0,
      method: "pdf-text",
      requiresOcr: false,
      status: "unsupported",
      error: "Invalid PDF signature. The file is corrupted or not a valid PDF document.",
    };
  }

  // 2. Direct text extraction attempt
  if (!options.forceOcr) {
    try {
      const { PDFParse } = await import("pdf-parse");
      const parser = new PDFParse({ data: buffer });
      const textResult = await parser.getText();
      const pageCount = textResult.total || (Array.isArray(textResult.pages) ? textResult.pages.length : 1);

      let rawText = "";
      if (Array.isArray(textResult.pages) && textResult.pages.length > 0) {
        rawText = textResult.pages.map((p: any) => p.text || "").join("\n\n");
      } else {
        rawText = textResult.text || "";
      }
      await parser.destroy();

      const normalized = normalizeDocumentText(rawText);
      const wordCount = countWords(normalized);
      const alphanumericChars = (normalized.match(/[a-zA-Z0-9]/g) || []).length;

      // If document contains at least 15 words and 40 alphanumeric characters,
      // it has a readable, extractable text layer
      if (wordCount >= 15 && alphanumericChars >= 40) {
        return {
          text: normalized,
          pageCount,
          wordCount,
          method: "pdf-text",
          requiresOcr: false,
          status: "success",
        };
      }
    } catch (parseErr: any) {
      console.warn("Direct PDF text extraction exception, falling back to OCR:", parseErr?.message);
    }
  }

  // 3. Fallback to OCR for scanned/image-based PDF
  const ocrRes = await performOcrOnPdf(buffer, {
    maxPages: options.maxOcrPages || 5,
    timeoutMs: options.ocrTimeoutMs || 25000,
  });

  const ocrNormalized = normalizeDocumentText(ocrRes.text);
  const ocrWordCount = countWords(ocrNormalized);

  if (ocrWordCount >= 15) {
    return {
      text: ocrNormalized,
      pageCount: ocrRes.pageCount,
      wordCount: ocrWordCount,
      method: "ocr",
      requiresOcr: false,
      status: "ocr_completed",
    };
  } else if (ocrWordCount > 0) {
    return {
      text: ocrNormalized,
      pageCount: ocrRes.pageCount,
      wordCount: ocrWordCount,
      method: "ocr",
      requiresOcr: false,
      status: "insufficient_content",
      error: `Document yielded only ${ocrWordCount} words after OCR. A valid resume requires more content for analysis.`,
    };
  } else {
    return {
      text: "",
      pageCount: ocrRes.pageCount,
      wordCount: 0,
      method: "ocr",
      requiresOcr: true,
      status: "empty",
      error: ocrRes.error || "No readable text could be extracted from document even after OCR.",
    };
  }
}

export function createProcessedDocument(
  id: string,
  file: { name: string; size: number; type: string },
  role: DocumentRole,
  extractedText: string,
  options?: {
    statusOverride?: DocumentStatus;
    errorMessage?: string;
    interviewId?: string;
    extractionMethod?: "pdf-text" | "ocr" | "docx" | "txt" | "markdown";
    pageCount?: number;
  }
): ProcessedDocument {
  const normalized = normalizeDocumentText(extractedText);
  const wordCount = countWords(normalized);

  let status: DocumentStatus = options?.statusOverride || "indexed";
  let errorMessage = options?.errorMessage;

  if (!options?.statusOverride) {
    if (wordCount >= 15) {
      status = options?.extractionMethod === "ocr" ? "ocr_completed" : "indexed";
    } else if (wordCount > 0) {
      status = "insufficient_content";
      errorMessage = `Document contains minimal text (${wordCount} words). A valid resume requires more content for analysis.`;
    } else {
      status = "insufficient_content";
      errorMessage = "No readable text could be extracted from document.";
    }
  }

  return {
    id,
    name: file.name,
    role,
    mimeType: file.type || "application/octet-stream",
    size: file.size,
    extractedText: normalized,
    wordCount,
    status,
    pageCount: options?.pageCount,
    extractionMethod: options?.extractionMethod,
    errorMessage,
    uploadedAt: new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }),
    interviewId: options?.interviewId,
    isExplicit: true,
  };
}
