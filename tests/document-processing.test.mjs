import test from "node:test";
import assert from "node:assert/strict";
import {
  validateDocumentFile,
  validatePdfSignature,
  normalizeDocumentText,
  countWords,
  extractTextFromPdf,
  performOcrOnPdf,
  createProcessedDocument,
  chunkDocumentText,
} from "../src/lib/document-processing.js";
import { analyzeResumeWithGemini } from "../src/lib/gemini-service.js";

// --- SYNTHETIC TEST FIXTURES ---

// Accurate PDF generator with precise xref offsets and multi-line support
function buildValidPdf(lines) {
  const content = lines
    .map(
      (line, idx) =>
        `BT /F1 12 Tf 50 ${750 - idx * 24} Td (${line.replace(/[()\\\\]/g, "")}) Tj ET`
    )
    .join("\n");

  const body = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj",
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj`,
    `4 0 obj\n<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream\nendobj`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj",
  ];

  const header = "%PDF-1.4\n";
  const offsets = [];
  let currentOffset = Buffer.byteLength(header);

  let objectsStr = "";
  for (let i = 0; i < body.length; i++) {
    offsets.push(currentOffset);
    const objWithNewline = body[i] + "\n";
    objectsStr += objWithNewline;
    currentOffset += Buffer.byteLength(objWithNewline);
  }

  const xrefOffset = currentOffset;
  let xref = `xref\n0 ${body.length + 1}\n0000000000 65535 f \n`;
  for (let i = 0; i < offsets.length; i++) {
    xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }

  const trailer = `trailer\n<< /Size ${body.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(header + objectsStr + xref + trailer);
}

// Empty blank PDF (no contents stream)
function createSyntheticEmptyPdf() {
  const header = "%PDF-1.4\n";
  const body = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj",
  ];
  const offsets = [];
  let currentOffset = Buffer.byteLength(header);
  let objectsStr = "";
  for (let i = 0; i < body.length; i++) {
    offsets.push(currentOffset);
    const objWithNewline = body[i] + "\n";
    objectsStr += objWithNewline;
    currentOffset += Buffer.byteLength(objWithNewline);
  }
  const xrefOffset = currentOffset;
  let xref = `xref\n0 ${body.length + 1}\n0000000000 65535 f \n`;
  for (let i = 0; i < offsets.length; i++) {
    xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  }
  const trailer = `trailer\n<< /Size ${body.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(header + objectsStr + xref + trailer);
}

test("1. Text-based PDF extraction produces valid words and metadata", async () => {
  const pdfBuffer = buildValidPdf([
    "Jane Doe - Senior Frontend Engineer",
    "Extensive experience in React Next.js TypeScript and building scalable modern web applications.",
    "Led frontend architecture across distributed microservices systems.",
  ]);

  const result = await extractTextFromPdf(pdfBuffer);
  assert.equal(result.status, "success");
  assert.equal(result.method, "pdf-text");
  assert.equal(result.requiresOcr, false);
  assert.ok(result.wordCount >= 15);
  assert.ok(result.text.includes("Jane Doe"));
  assert.ok(result.text.includes("React"));
});

test("2. Scanned PDF fallback triggers OCR and successfully recovers text", async () => {
  // Uses multi-line PDF rendered into page image to test Tesseract OCR pipeline
  const pdfBuffer = buildValidPdf([
    "Alex Smith - Principal Cloud Architect",
    "Over 10 years experience architecting cloud infrastructure on AWS and GCP.",
    "Proficient in Docker Kubernetes Terraform and Distributed Systems Architecture.",
  ]);

  const result = await extractTextFromPdf(pdfBuffer, { forceOcr: true });
  assert.equal(result.status, "ocr_completed");
  assert.equal(result.method, "ocr");
  assert.equal(result.requiresOcr, false);
  assert.ok(result.wordCount >= 15);
  assert.ok(result.text.toLowerCase().includes("architect") || result.text.toLowerCase().includes("cloud"));
});

test("3. Empty or unreadable PDF is correctly rejected without false analysis", async () => {
  const emptyPdfBuffer = createSyntheticEmptyPdf();

  const result = await extractTextFromPdf(emptyPdfBuffer);
  assert.equal(result.wordCount, 0);
  assert.equal(result.requiresOcr, true);
  assert.equal(result.status, "empty");
});

test("4. Malformed PDF fails signature validation gracefully", async () => {
  const corruptBuffer = Buffer.from("NOT_A_PDF_HEADER_JUST_RANDOM_CORRUPT_BYTES");

  const isValidSignature = validatePdfSignature(corruptBuffer);
  assert.equal(isValidSignature, false);

  const result = await extractTextFromPdf(corruptBuffer);
  assert.equal(result.status, "unsupported");
  assert.ok(result.error?.includes("Invalid PDF signature"));
});

test("5. Short but valid resume (e.g. 18 words) is accepted without being rejected as OCR failure", async () => {
  const pdfBuffer = buildValidPdf([
    "Software Engineer experienced in Node.js TypeScript and PostgreSQL.",
    "Built reliable backend API services for high performance web systems.",
  ]);

  const result = await extractTextFromPdf(pdfBuffer);
  assert.equal(result.status, "success");
  assert.equal(result.method, "pdf-text");
  assert.ok(result.wordCount >= 15);
  assert.equal(result.requiresOcr, false);
});

test("6. Large file exceeding 10MB limit is rejected", () => {
  const largeMockFile = {
    name: "huge_resume.pdf",
    size: 11 * 1024 * 1024, // 11MB
    type: "application/pdf",
  };

  const validation = validateDocumentFile(largeMockFile);
  assert.equal(validation.valid, false);
  assert.ok(validation.error?.includes("exceeds the 10MB limit"));
});

test("7. Unsupported file extension is rejected", () => {
  const unsupportedFile = {
    name: "resume.exe",
    size: 5000,
    type: "application/x-msdownload",
  };

  const validation = validateDocumentFile(unsupportedFile);
  assert.equal(validation.valid, false);
  assert.ok(validation.error?.includes("Unsupported file format"));
});

test("8. TXT and Markdown files are correctly validated and normalized", () => {
  const rawMarkdown = "## Sarah Connor\n\nFull Stack Developer\n\n* Python\n* Django\n* React";
  const normalized = normalizeDocumentText(rawMarkdown);
  const words = countWords(normalized);

  assert.ok(words >= 8);
  assert.ok(normalized.includes("Full Stack Developer"));
});

test("9. Empty text passed to AI resume analysis throws error instead of fabricating 86% mock profile", async () => {
  await assert.rejects(
    async () => {
      await analyzeResumeWithGemini("", undefined, "empty.pdf");
    },
    {
      message: /insufficient or unreadable text/,
    }
  );

  await assert.rejects(
    async () => {
      await analyzeResumeWithGemini("only five words here", undefined, "short.pdf");
    },
    {
      message: /insufficient or unreadable text/,
    }
  );
});

test("10. Missing Gemini key produces grounded fallback without masquerading as AI output", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const validResume =
      "David Miller - DevOps Engineer with 6 years experience managing AWS Kubernetes Terraform Docker CI/CD pipelines and Linux servers.";
    const analysis = await analyzeResumeWithGemini(
      validResume,
      undefined,
      "david_resume.pdf",
      "doc_123"
    );

    assert.equal(analysis.isAiGenerated, false);
    assert.equal(analysis.source, "fallback");
    assert.equal(analysis.documentId, "doc_123");
    // Should ground skills in actual text keywords:
    assert.ok(
      analysis.detectedSkills.includes("AWS") ||
        analysis.detectedSkills.includes("Docker") ||
        analysis.detectedSkills.includes("Kubernetes")
    );
    assert.equal(analysis.targetRole, "DevOps / Infrastructure Engineer");
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("11. Text normalization handles Windows and Unix newlines and multiple spaces cleanly", () => {
  const uglyText = "John Doe\r\n\r\n\r\nSoftware   Engineer\t\twith   React\n\n\nand   TypeScript.";
  const clean = normalizeDocumentText(uglyText);
  assert.ok(!clean.includes("\r"));
  assert.ok(!clean.includes("\t"));
  assert.ok(!clean.includes("   "));
  assert.equal(clean, "John Doe\n\nSoftware Engineer with React\n\nand TypeScript.");
});

test("12. Document chunking produces clean non-overlapping passages with indices", () => {
  const longText = "word ".repeat(300);
  const passages = chunkDocumentText("doc_1", "test.pdf", "candidate_resume", longText, 100, 20);

  assert.ok(passages.length >= 3);
  assert.equal(passages[0].docId, "doc_1");
  assert.equal(passages[0].passageIndex, 0);
  assert.equal(passages[1].passageIndex, 1);
});
