import test from "node:test";
import assert from "node:assert/strict";
import {
  validateDocumentFile,
  validatePdfSignature,
  isPdfEncrypted,
  normalizeDocumentText,
  countWords,
  extractTextFromPdf,
  performOcrOnPdf,
  createProcessedDocument,
  extractStructuredResumeData,
  chunkDocumentText,
} from "../src/lib/document-processing.js";
import {
  saveDocumentToStorage,
  loadSavedDocuments,
  saveProfileAnalysis,
  loadSavedProfileAnalysis,
  getActiveCandidateResume,
} from "../src/lib/storage-service.js";
import mammoth from "mammoth";

// --- SYNTHETIC PDF BUILDERS ---

// Single-page PDF generator
function buildSinglePagePdf(lines) {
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

// Multi-page PDF generator
function buildMultiPagePdf(page1Lines, page2Lines) {
  const c1 = page1Lines
    .map(
      (line, idx) =>
        `BT /F1 12 Tf 50 ${750 - idx * 24} Td (${line.replace(/[()\\\\]/g, "")}) Tj ET`
    )
    .join("\n");

  const c2 = page2Lines
    .map(
      (line, idx) =>
        `BT /F1 12 Tf 50 ${750 - idx * 24} Td (${line.replace(/[()\\\\]/g, "")}) Tj ET`
    )
    .join("\n");

  const body = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R 6 0 R] /Count 2 >>\nendobj",
    // Page 1
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj`,
    `4 0 obj\n<< /Length ${Buffer.byteLength(c1)} >>\nstream\n${c1}\nendstream\nendobj`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj",
    // Page 2
    `6 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 7 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj`,
    `7 0 obj\n<< /Length ${Buffer.byteLength(c2)} >>\nstream\n${c2}\nendstream\nendobj`,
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

// Blank/Empty PDF generator
function buildEmptyPdf() {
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

// Encrypted PDF generator mock
function buildEncryptedPdfMock() {
  const header = "%PDF-1.4\n";
  const body = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] >>\nendobj",
    "4 0 obj\n<< /Filter /Standard /V 2 /R 3 /P -1052 >>\nendobj",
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
  const trailer = `trailer\n<< /Size ${body.length + 1} /Root 1 0 R /Encrypt 4 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(header + objectsStr + xref + trailer);
}

// ==================== PHASE 1 TEST SUITE ====================

test("Phase 1.1: Native multi-page PDF text extraction preserves pages and paragraph structure", async () => {
  const p1 = [
    "Alex Mercer",
    "Email: alex.mercer@gmail.com | Phone: +1 555-019-2834 | github.com/alexmercer",
    "Principal Distributed Systems Engineer with 8 years of experience building high-throughput microservices.",
    "Technical Skills: Go, Rust, Java, Kubernetes, Kafka, Redis, PostgreSQL, gRPC, Docker, AWS.",
  ];
  const p2 = [
    "Work Experience:",
    "Staff Backend Engineer at Stripe - 2021 to Present",
    "Designed and scaled asynchronous payment ingestion pipeline handling 50k transactions/sec.",
    "Education:",
    "B.S. in Computer Science, Carnegie Mellon University, 2016",
    "Certifications: AWS Certified Solutions Architect Professional",
  ];

  const pdfBuffer = buildMultiPagePdf(p1, p2);
  const result = await extractTextFromPdf(pdfBuffer);

  assert.equal(result.status, "success");
  assert.equal(result.method, "pdf-text");
  assert.equal(result.pageCount, 2);
  assert.ok(result.wordCount >= 50);
  assert.ok(result.text.includes("Alex Mercer"));
  assert.ok(result.text.includes("alex.mercer@gmail.com"));
  assert.ok(result.text.includes("Carnegie Mellon University"));
  assert.ok(result.text.includes("Kafka"));

  // Check structured extraction
  assert.ok(result.structuredData);
  assert.equal(result.structuredData.candidateName, "Alex Mercer");
  assert.equal(result.structuredData.contactInfo.email, "alex.mercer@gmail.com");
  assert.equal(result.structuredData.contactInfo.github, "github.com/alexmercer");
  assert.ok(result.structuredData.programmingLanguages.includes("Go"));
  assert.ok(result.structuredData.programmingLanguages.includes("Rust"));
  assert.ok(result.structuredData.toolsAndTechnologies.includes("Kafka"));
  assert.equal(result.structuredData.yearsOfExperience, 8);
});

test("Phase 1.2: Free local OCR recovers text from rendered PDF pages without external APIs", async () => {
  const testLines = [
    "Michael Vance",
    "Senior Cloud Architect",
    "Skills: Python, Terraform, Docker, AWS, Kubernetes, Linux",
    "Education: B.S. in Software Engineering, 2018",
  ];
  const pdfBuffer = buildSinglePagePdf(testLines);

  // Force OCR path to verify local Tesseract worker
  const ocrRes = await performOcrOnPdf(pdfBuffer, { maxPages: 1, timeoutMs: 20000 });
  assert.ok(ocrRes.text.length > 0);
  const words = countWords(ocrRes.text);
  assert.ok(words >= 8, `Expected at least 8 OCR words, got ${words}`);

  const normalized = normalizeDocumentText(ocrRes.text);
  assert.ok(
    normalized.toLowerCase().includes("cloud") ||
      normalized.toLowerCase().includes("architect") ||
      normalized.toLowerCase().includes("python") ||
      normalized.toLowerCase().includes("aws"),
    "OCR text should contain words rendered on canvas"
  );
});

test("Phase 1.3: Short valid resume (8-12 words) is accepted natively without false OCR failure", async () => {
  // A brief but valid resume with candidate name, role and skills
  const shortLines = [
    "Sarah Connor",
    "Email: sarah@skynet.dev",
    "Senior DevOps Engineer",
    "Kubernetes Terraform AWS Python",
  ];
  const pdfBuffer = buildSinglePagePdf(shortLines);
  const result = await extractTextFromPdf(pdfBuffer);

  assert.equal(result.status, "success");
  assert.equal(result.method, "pdf-text");
  assert.ok(result.wordCount >= 8 && result.wordCount <= 20);
  assert.ok(result.structuredData);
  assert.equal(result.structuredData.candidateName, "Sarah Connor");
  assert.equal(result.structuredData.contactInfo.email, "sarah@skynet.dev");
});

test("Phase 1.4: Blank or empty PDF returns status 'empty' and never claims false OCR success", async () => {
  const emptyBuffer = buildEmptyPdf();
  const result = await extractTextFromPdf(emptyBuffer);

  assert.equal(result.status, "empty");
  assert.equal(result.wordCount, 0);
  assert.equal(result.requiresOcr, true);
  assert.ok(result.error);
});

test("Phase 1.5: Malformed PDF buffer is rejected with status 'unsupported'", async () => {
  const corruptBuffer = Buffer.from("THIS IS NOT A VALID PDF FILE HEADER");
  const result = await extractTextFromPdf(corruptBuffer);

  assert.equal(result.status, "unsupported");
  assert.equal(result.wordCount, 0);
  assert.ok(result.error?.includes("Invalid PDF signature"));
});

test("Phase 1.6: Encrypted PDF is detected with status 'encrypted'", async () => {
  const encBuffer = buildEncryptedPdfMock();
  assert.equal(isPdfEncrypted(encBuffer), true);

  const result = await extractTextFromPdf(encBuffer);
  assert.equal(result.status, "encrypted");
  assert.ok(result.error?.includes("encrypted") || result.error?.includes("password"));
});

test("Phase 1.7: Structured resume data heuristic extracts all key fields without hallucinations", () => {
  const resumeText = `
Johnathan Doe
Email: j.doe@example.org | Phone: (415) 555-7890 | linkedin.com/in/johndoe | github.com/johndoe
Location: San Francisco, CA

PROFESSIONAL SUMMARY
Senior Backend Engineer with 5 years of experience in distributed systems, microservices, and high-volume data pipelines.

TECHNICAL SKILLS
Languages: Python, Go, TypeScript, SQL, Bash
Frameworks: FastAPI, Django, Express.js, React
Tools & Cloud: PostgreSQL, Redis, Apache Kafka, Docker, Kubernetes, AWS, Terraform, Git, CI/CD

WORK EXPERIENCE
Senior Backend Engineer | Acme Corp | 2022 - Present
- Architected event-driven distributed system in Go and Kafka.
- Reduced API latency by 45% using Redis caching.

Software Engineer | Beta Startup | 2019 - 2022
- Developed Python FastAPI microservices and PostgreSQL database schemas.

EDUCATION
Bachelor of Science in Computer Science | UC Berkeley | 2019

CERTIFICATIONS & ACHIEVEMENTS
- AWS Certified Solutions Architect Associate
- Hackathon First Place Winner 2020
`;

  const structured = extractStructuredResumeData(resumeText);

  assert.equal(structured.candidateName, "Johnathan Doe");
  assert.equal(structured.contactInfo.email, "j.doe@example.org");
  assert.equal(structured.contactInfo.phone, "(415) 555-7890");
  assert.equal(structured.contactInfo.linkedin, "linkedin.com/in/johndoe");
  assert.equal(structured.contactInfo.github, "github.com/johndoe");
  assert.equal(structured.yearsOfExperience, 5);

  // Languages
  assert.ok(structured.programmingLanguages.includes("Python"));
  assert.ok(structured.programmingLanguages.includes("Go"));
  assert.ok(structured.programmingLanguages.includes("TypeScript"));

  // Frameworks
  assert.ok(structured.frameworks.includes("FastAPI"));
  assert.ok(structured.frameworks.includes("Django"));

  // Tools & DB
  assert.ok(structured.toolsAndTechnologies.includes("Kafka"));
  assert.ok(structured.toolsAndTechnologies.includes("Redis"));
  assert.ok(structured.toolsAndTechnologies.includes("Docker"));

  // Education
  assert.ok(structured.education.length > 0);
  assert.ok(structured.education.some((e) => e.degree.includes("Computer Science")));

  // Experience
  assert.ok(structured.workExperience.length > 0);
  assert.ok(structured.workExperience.some((w) => w.role.includes("Senior Backend Engineer")));

  // Certifications & Achievements
  assert.ok(structured.certifications.length > 0);
  assert.ok(structured.achievements.length > 0);
});

test("Phase 1.8: Storage service replaces candidate resume and invalidates old profile analysis", () => {
  // Clear any existing localStorage mock
  const storageMap = new Map();
  global.localStorage = {
    getItem: (key) => storageMap.get(key) || null,
    setItem: (key, val) => storageMap.set(key, String(val)),
    removeItem: (key) => storageMap.delete(key),
    clear: () => storageMap.clear(),
  };

  // 1. Upload initial resume
  const firstDoc = createProcessedDocument(
    "doc_first",
    { name: "Old_Resume.pdf", size: 12000, type: "application/pdf" },
    "candidate_resume",
    "Old candidate text with Junior Java experience",
    { statusOverride: "indexed" }
  );
  saveDocumentToStorage(firstDoc);

  // 2. Save profile analysis for first resume
  saveProfileAnalysis({
    documentId: "doc_first",
    fileName: "Old_Resume.pdf",
    uploadDate: "Nov 25, 2026",
    score: 70,
    targetRole: "Junior Java Developer",
    detectedSkills: ["Java"],
    missingSkills: ["Spring"],
    strengths: ["Basic OOP"],
    recommendations: ["Learn Spring Boot"],
    workExperienceYears: 1,
    source: "fallback",
  });

  assert.equal(getActiveCandidateResume()?.id, "doc_first");
  assert.ok(loadSavedProfileAnalysis() !== null);

  // 3. Candidate uploads a replacement resume
  const replacementDoc = createProcessedDocument(
    "doc_replacement",
    { name: "New_Senior_Resume.pdf", size: 15000, type: "application/pdf" },
    "candidate_resume",
    "New senior candidate text with 7 years of Kubernetes, Go and distributed systems experience",
    { statusOverride: "indexed" }
  );
  saveDocumentToStorage(replacementDoc);

  // 4. Invalidation verification
  const activeResume = getActiveCandidateResume();
  assert.equal(activeResume?.id, "doc_replacement");
  assert.equal(activeResume?.isActive, true);

  const docs = loadSavedDocuments();
  const oldDoc = docs.find((d) => d.id === "doc_first");
  assert.equal(oldDoc?.isActive, false, "Prior candidate resume must be deactivated");

  // Crucial: Old profile analysis MUST be invalidated upon resume replacement
  const analysisAfterReplacement = loadSavedProfileAnalysis();
  assert.equal(
    analysisAfterReplacement,
    null,
    "Stale profile analysis must be invalidated when a new resume is uploaded"
  );
});

