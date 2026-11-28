import test from "node:test";
import assert from "node:assert/strict";
import {
  getRoleFocusAreas,
  getRoleFallbackQuestions,
} from "../src/lib/role-blueprints.ts";
import {
  generatePersonalizedQuestionsWithGemini,
  analyzeResumeWithGemini,
} from "../src/lib/gemini-service.ts";
import {
  validatePdfSignature,
  extractTextFromPdf,
} from "../src/lib/document-processing.ts";

// Synthetic PDF builder with precise cross-reference table and font resources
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

// Multi-page synthetic PDF builder
function buildMultiPagePdf(pagesLines) {
  const pageRefs = pagesLines.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
  let body = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj",
    `2 0 obj\n<< /Type /Pages /Kids [${pageRefs}] /Count ${pagesLines.length} >>\nendobj`,
  ];

  let objIndex = 3;
  for (let i = 0; i < pagesLines.length; i++) {
    const lines = pagesLines[i];
    const pageObjIdx = objIndex++;
    const contentsObjIdx = objIndex++;
    const fontObjIdx = objIndex++;

    const content = lines
      .map(
        (line, idx) =>
          `BT /F1 12 Tf 50 ${750 - idx * 24} Td (${line.replace(/[()\\\\]/g, "")}) Tj ET`
      )
      .join("\n");

    body.push(
      `${pageObjIdx} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentsObjIdx} 0 R /Resources << /Font << /F1 ${fontObjIdx} 0 R >> >> >>\nendobj`
    );
    body.push(
      `${contentsObjIdx} 0 obj\n<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream\nendobj`
    );
    body.push(
      `${fontObjIdx} 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj`
    );
  }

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

// Synthetic empty PDF with no streams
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

// ==========================================
// ROLE-SPECIFIC QUESTION GENERATION TESTS
// ==========================================

test("1. Frontend Developer receives frontend-oriented questions and focus areas", () => {
  const focusAreas = getRoleFocusAreas("Frontend Developer");
  assert.ok(focusAreas.some((f) => f.includes("React") || f.includes("Component")));
  assert.ok(focusAreas.some((f) => f.includes("Performance") || f.includes("Web Vitals")));

  const questions = getRoleFallbackQuestions("Frontend Developer", "Intermediate");
  assert.equal(questions.length, 5);

  const allText = questions.map((q) => q.question.toLowerCase()).join(" ");
  assert.ok(allText.includes("react") || allText.includes("component") || allText.includes("inp"));
  assert.ok(!allText.includes("window function"));
  assert.ok(!allText.includes("b-tree"));

  // Check attribution
  assert.equal(questions[0].isAiGenerated, false);
  assert.equal(questions[0].source, "fallback");
});

test("2. Backend Developer receives backend-oriented questions without frontend React bias", () => {
  const focusAreas = getRoleFocusAreas("Backend Developer");
  assert.ok(focusAreas.some((f) => f.includes("API") || f.includes("Database")));
  assert.ok(focusAreas.some((f) => f.includes("Caching") || f.includes("Concurrency")));

  const questions = getRoleFallbackQuestions("Backend Developer", "Advanced");
  assert.equal(questions.length, 5);

  const allText = questions.map((q) => q.question.toLowerCase()).join(" ");
  assert.ok(allText.includes("database") || allText.includes("idempotent") || allText.includes("index") || allText.includes("transaction"));
  assert.ok(!allText.includes("react server component"));
  assert.ok(!allText.includes("core web vitals"));

  assert.equal(questions[0].difficulty, "Hard");
  assert.equal(questions[0].isAiGenerated, false);
});

test("3. Data Analyst receives SQL, window functions, and experimentation questions", () => {
  const focusAreas = getRoleFocusAreas("Data Analyst");
  assert.ok(focusAreas.some((f) => f.includes("SQL")));
  assert.ok(focusAreas.some((f) => f.includes("Statistical") || f.includes("Metric")));

  const questions = getRoleFallbackQuestions("Data Analyst", "Intermediate");
  assert.equal(questions.length, 5);

  const allText = questions.map((q) => q.question.toLowerCase()).join(" ");
  assert.ok(allText.includes("sql") || allText.includes("window") || allText.includes("metric") || allText.includes("a/b test"));
  assert.ok(!allText.includes("tailwind"));
  assert.ok(!allText.includes("hydration"));
});

test("4. Product Analyst receives product metrics, cohort retention, and funnel questions", () => {
  const focusAreas = getRoleFocusAreas("Product Analyst");
  assert.ok(focusAreas.some((f) => f.includes("Metric") || f.includes("Funnel") || f.includes("KPI")));
  assert.ok(focusAreas.some((f) => f.includes("Experimentation") || f.includes("A/B Testing")));

  const questions = getRoleFallbackQuestions("Product Analyst", "Intermediate");
  assert.equal(questions.length, 5);

  const allText = questions.map((q) => q.question.toLowerCase()).join(" ");
  assert.ok(allText.includes("retention") || allText.includes("metric") || allText.includes("experiment") || allText.includes("l28") || allText.includes("srm"));
});

test("5. Different roles receive distinct, differentiated questions", () => {
  const frontendQ = getRoleFallbackQuestions("Frontend Developer");
  const backendQ = getRoleFallbackQuestions("Backend Developer");
  const dataQ = getRoleFallbackQuestions("Data Analyst");
  const productQ = getRoleFallbackQuestions("Product Analyst");
  const fullstackQ = getRoleFallbackQuestions("Full Stack Developer");

  const feFirst = frontendQ[0].question;
  const beFirst = backendQ[0].question;
  const daFirst = dataQ[0].question;
  const paFirst = productQ[0].question;
  const fsFirst = fullstackQ[0].question;

  assert.notEqual(feFirst, beFirst, "Frontend and Backend must have different questions");
  assert.notEqual(beFirst, daFirst, "Backend and Data Analyst must have different questions");
  assert.notEqual(daFirst, paFirst, "Data Analyst and Product Analyst must have different questions");
  assert.notEqual(feFirst, fsFirst, "Frontend and Full Stack must have different questions");
});

test("6. Fallback questions correctly label isAiGenerated: false and source: 'fallback'", () => {
  const questions = getRoleFallbackQuestions("Software Engineer", "Beginner");
  for (const q of questions) {
    assert.equal(q.isAiGenerated, false);
    assert.equal(q.source, "fallback");
    assert.equal(q.difficulty, "Easy");
    assert.ok(q.question.length > 20);
    assert.ok(q.expectedKeyPoints.length >= 3);
  }
});

test("7. Gemini generation when key is missing returns role-specific calibrated fallback", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const questions = await generatePersonalizedQuestionsWithGemini({
      role: "Backend Developer",
      category: "Technical",
      difficulty: "Hard",
      experienceLevel: "Senior",
      focusAreas: ["API Design & REST/gRPC Contracts", "Database Indexing & Query Optimization"],
    });

    assert.equal(questions.length, 5);
    assert.equal(questions[0].isAiGenerated, false);
    assert.equal(questions[0].source, "fallback");
    assert.ok(questions[0].relevanceReason.includes("Backend Developer"));

    const combined = questions.map((q) => q.question).join(" ");
    assert.ok(combined.includes("idempotent") || combined.includes("database") || combined.includes("B-tree"));
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

// ==========================================
// PDF TEXT EXTRACTION & OCR TESTS
// ==========================================

test("8. Text-based PDF extraction works natively with pdf-parse v2 and strips page markers", async () => {
  const pdfBuffer = buildValidPdf([
    "Alex Johnson - Full Stack Engineer",
    "Specialized in TypeScript React Next.js Node.js and PostgreSQL database design.",
    "Led migration of microservices architecture reducing p99 latency by 35 percent.",
  ]);

  const res = await extractTextFromPdf(pdfBuffer);
  assert.equal(res.status, "success");
  assert.equal(res.method, "pdf-text");
  assert.equal(res.requiresOcr, false);
  assert.ok(res.wordCount >= 15);
  assert.ok(res.text.includes("Alex Johnson"));
  assert.ok(res.text.includes("PostgreSQL"));
  // Ensure page footer marker is stripped
  assert.ok(!res.text.includes("-- 1 of 1 --"));
});

test("9. Multi-page PDF extracts text across pages", async () => {
  const multiPdf = buildMultiPagePdf([
    [
      "Page One: Candidate Education and Background",
      "BS in Computer Science graduated with honors and distinguished achievements in systems design.",
    ],
    [
      "Page Two: Technical Experience and Projects",
      "Architected real-time streaming pipeline using Apache Kafka Redis and Golang microservices.",
    ],
  ]);

  const res = await extractTextFromPdf(multiPdf);
  assert.equal(res.status, "success");
  assert.equal(res.method, "pdf-text");
  assert.ok(res.wordCount >= 25);
  assert.ok(res.text.includes("Page One"));
  assert.ok(res.text.includes("Page Two"));
  assert.ok(res.text.includes("Apache Kafka"));
  assert.equal(res.pageCount, 2);
});

test("10. Short but valid resume (>= 15 words) is accepted natively without forcing OCR", async () => {
  const shortResume = buildValidPdf([
    "Frontend Developer skilled in React Next.js Tailwind CSS JavaScript and web performance optimization.",
    "Built responsive user interfaces and modern web applications.",
  ]);

  const res = await extractTextFromPdf(shortResume);
  assert.equal(res.status, "success");
  assert.equal(res.method, "pdf-text");
  assert.equal(res.requiresOcr, false);
  assert.ok(res.wordCount >= 15);
});

test("11. Empty PDF without extractable text layer is flagged as empty and requires OCR", async () => {
  const emptyPdf = buildEmptyPdf();
  const res = await extractTextFromPdf(emptyPdf);

  assert.equal(res.wordCount, 0);
  assert.equal(res.requiresOcr, true);
  assert.equal(res.status, "empty");
});

test("12. Malformed non-PDF buffer fails signature check gracefully", async () => {
  const corruptBuffer = Buffer.from("THIS IS NOT A VALID PDF FILE HEADER");
  const isValidSig = validatePdfSignature(corruptBuffer);
  assert.equal(isValidSig, false);

  const res = await extractTextFromPdf(corruptBuffer);
  assert.equal(res.status, "unsupported");
  assert.ok(res.error?.includes("Invalid PDF signature"));
});

test("13. Scanned PDF fallback triggers OCR and extracts text accurately", async () => {
  const pdfBuffer = buildValidPdf([
    "Dr Marcus Brody - Principal Machine Learning Engineer",
    "Expertise in PyTorch TensorFlow distributed training and natural language processing models.",
    "Published 5 papers on deep learning transformers and computer vision architectures.",
  ]);

  const res = await extractTextFromPdf(pdfBuffer, { forceOcr: true });
  assert.equal(res.status, "ocr_completed");
  assert.equal(res.method, "ocr");
  assert.equal(res.requiresOcr, false);
  assert.ok(res.wordCount >= 15);
  assert.ok(
    res.text.toLowerCase().includes("marcus") ||
      res.text.toLowerCase().includes("machine") ||
      res.text.toLowerCase().includes("learning") ||
      res.text.toLowerCase().includes("pytorch")
  );
});

test("14. Extracted OCR text feeds into resume analysis without fabrication", async () => {
  const ocrText =
    "Samantha Ray - Senior Data Analyst. Proficient in SQL BigQuery Tableau dbt Python Pandas and statistical modeling for user growth funnels.";

  const analysis = await analyzeResumeWithGemini(
    ocrText,
    undefined,
    "scanned_data_resume.pdf",
    "doc_ocr_001"
  );

  assert.equal(analysis.documentId, "doc_ocr_001");
  assert.ok(
    analysis.detectedSkills.includes("SQL") ||
      analysis.detectedSkills.includes("BigQuery") ||
      analysis.detectedSkills.includes("Tableau") ||
      analysis.detectedSkills.includes("dbt") ||
      analysis.detectedSkills.includes("Python")
  );
  assert.equal(analysis.targetRole, "Data Analyst");
});
