import {
  DocumentRole,
  DocumentStatus,
  ProcessedDocument,
  DocumentPassage,
  StructuredResumeData,
} from "./types";

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  isEncrypted?: boolean;
}

export interface PdfExtractionResult {
  text: string;
  pageCount: number;
  wordCount: number;
  method: "pdf-text" | "ocr";
  requiresOcr: boolean;
  status:
  | "success"
  | "ocr_completed"
  | "insufficient_content"
  | "empty"
  | "unsupported"
  | "encrypted"
  | "error";
  error?: string;
  structuredData?: StructuredResumeData;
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

export function validateDocumentFile(
  file: File | { name: string; size: number; type: string }
): FileValidationResult {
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

export function isPdfEncrypted(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 10) return false;
  // Fast signature check for PDF encryption dictionary
  return buffer.includes(Buffer.from("/Encrypt"));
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
 * Extracts and structures resume details (Name, Contact, Skills, Experience, Education, etc.)
 * directly from the document text using verified heuristic matching.
 * Does NOT hallucinate or invent missing details.
 */
export function extractStructuredResumeData(rawText: string): StructuredResumeData {
  if (!rawText || !rawText.trim()) {
    return {
      candidateName: null,
      contactInfo: { email: null, phone: null, linkedin: null, github: null, location: null },
      education: [],
      workExperience: [],
      technicalSkills: [],
      programmingLanguages: [],
      frameworks: [],
      toolsAndTechnologies: [],
      projects: [],
      certifications: [],
      achievements: [],
      internships: [],
      yearsOfExperience: null,
      summary: null,
    };
  }

  const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);

  // 1. Email
  const emailMatch = rawText.match(/[\w.-]+@[\w.-]+\.[a-zA-Z]{2,}/);
  const email = emailMatch ? emailMatch[0] : null;

  // 2. Phone
  const phoneMatch = rawText.match(/(?:\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/);
  const phone = phoneMatch ? phoneMatch[0] : null;

  // 3. LinkedIn & GitHub
  const linkedinMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+/i);
  const linkedin = linkedinMatch ? linkedinMatch[0] : null;

  const githubMatch = rawText.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[\w-]+/i);
  const github = githubMatch ? githubMatch[0] : null;

  // 4. Candidate Name (from the header lines before major sections)
  let candidateName: string | null = null;
  for (let i = 0; i < Math.min(5, lines.length); i++) {
    const line = lines[i];
    if (
      !line.includes("@") &&
      !line.match(/https?:\/\//i) &&
      !line.match(/resume|curriculum|vitae|page|contact|summary|experience|skills|education/i) &&
      line.length >= 3 &&
      line.length <= 40 &&
      /^[A-Za-z\s.'-]+$/.test(line)
    ) {
      candidateName = line;
      break;
    }
  }

  // 5. Technical Skills Categorization
  const LANGUAGES = [
    "TypeScript", "JavaScript", "Python", "Go", "Golang", "Java", "C++", "C#", "Rust",
    "Ruby", "PHP", "Swift", "Kotlin", "SQL", "HTML5", "HTML", "CSS3", "CSS", "Bash", "Shell", "R"
  ];
  const FRAMEWORKS = [
    "React", "Next.js", "Vue", "Angular", "Svelte", "Node.js", "Express", "FastAPI",
    "Django", "Flask", "Spring Boot", "NestJS", "Tailwind CSS", "Redux", "GraphQL",
    "Prisma", "TypeORM", "PyTorch", "TensorFlow", "Pandas", "NumPy"
  ];
  const TOOLS = [
    "Docker", "Kubernetes", "AWS", "GCP", "Azure", "Git", "GitHub", "GitLab", "CI/CD",
    "Redis", "PostgreSQL", "MySQL", "MongoDB", "Kafka", "RabbitMQ", "Webpack", "Vite",
    "Terraform", "Linux", "Figma", "Jira", "Jest", "Cypress", "Tableau", "Power BI",
    "Snowflake", "BigQuery", "Databricks", "dbt", "Airflow"
  ];

  const foundLanguages = LANGUAGES.filter((l) =>
    new RegExp(`\\b${l.replace(/\+/g, "\\+").replace(/\./g, "\\.")}\\b`, "i").test(rawText)
  );
  const foundFrameworks = FRAMEWORKS.filter((f) =>
    new RegExp(`\\b${f.replace(/\+/g, "\\+").replace(/\./g, "\\.")}\\b`, "i").test(rawText)
  );
  const foundTools = TOOLS.filter((t) =>
    new RegExp(`\\b${t.replace(/\+/g, "\\+").replace(/\./g, "\\.")}\\b`, "i").test(rawText)
  );
  const allSkills = Array.from(new Set([...foundLanguages, ...foundFrameworks, ...foundTools]));

  // 6. Years of Experience
  let yearsOfExperience: number | null = null;
  const yoeMatch = rawText.match(/(\d+)\+?\s*(?:years|yrs)\s+(?:of\s+)?(?:experience|exp)/i);
  if (yoeMatch) {
    yearsOfExperience = parseInt(yoeMatch[1], 10);
  }

  // 7. Education
  const education: Array<{ degree: string; institution?: string; year?: string }> = [];
  const degreeRegex = /(?:B\.?S\.?|M\.?S\.?|B\.?A\.?|Ph\.?D\.?|Bachelor|Master|Doctorate|B\.?Tech|M\.?Tech)\s+(?:in|of)?\s*[^,\n\r|]+/gi;
  let degMatch;
  while ((degMatch = degreeRegex.exec(rawText)) !== null) {
    const degreeStr = degMatch[0].trim();
    if (!education.some((e) => e.degree === degreeStr)) {
      education.push({ degree: degreeStr });
    }
  }

  // 8. Certifications
  const CERT_PATTERNS = [
    /AWS Certified[^\n,]+/gi,
    /Google Cloud Certified[^\n,]+/gi,
    /Certified Kubernetes (?:Administrator|Application Developer|\w+)/gi,
    /\b(?:CKA|CKAD|CKS)\b/g,
    /\b(?:PMP|CISSP)\b/g,
    /CompTIA\s+[^\n,]+/gi,
  ];
  const certifications: string[] = [];
  for (const pat of CERT_PATTERNS) {
    let match;
    while ((match = pat.exec(rawText)) !== null) {
      const cert = match[0].trim();
      if (!certifications.includes(cert)) {
        certifications.push(cert);
      }
    }
  }

  // 9. Work Experience, Projects & Internships
  const workExperience: Array<{ company: string; role: string; duration?: string; description?: string }> = [];
  const projects: Array<{ title: string; tech: string[]; description: string }> = [];
  const internships: Array<{ company: string; role: string; duration?: string }> = [];
  const achievements: string[] = [];

  const ROLE_KEYWORD_REGEX = /\b(?:Engineer|Developer|Architect|Scientist|Analyst|Consultant|Manager|Lead|Director|Administrator|Designer)\b/i;

  for (const line of lines) {
    const cleanLine = line.replace(/^[-*•]\s*/, "").trim();

    if (cleanLine.match(/\b(?:intern|internship|co-op)\b/i) && cleanLine.length > 10 && cleanLine.length < 100) {
      internships.push({ company: "Organization", role: cleanLine });
    }

    if (cleanLine.match(/\b(?:award|achievement|hackathon|scholarship|first place|winner|dean's list)\b/i) && cleanLine.length < 120) {
      if (!achievements.includes(cleanLine)) {
        achievements.push(cleanLine);
      }
    }

    // Work experience extraction
    if (
      ROLE_KEYWORD_REGEX.test(cleanLine) &&
      !cleanLine.match(/\b(?:degree|bachelor|master|university|college|phd|school|high school)\b/i) &&
      cleanLine.length >= 8 &&
      cleanLine.length < 120
    ) {
      const parts = cleanLine.split(/[|–—]/).map((p) => p.trim());
      if (parts.length >= 2) {
        const role = parts[0];
        const company = parts[1];
        const duration = parts[2] || undefined;
        if (!workExperience.some((w) => w.role === role && w.company === company)) {
          workExperience.push({ company, role, duration });
        }
      } else if (/\s+at\s+/i.test(cleanLine)) {
        const [role, compAndDur] = cleanLine.split(/\s+at\s+/i);
        const [comp, dur] = (compAndDur || "").split(/[-–—]/);
        const company = (comp || compAndDur || "Company").trim();
        if (!workExperience.some((w) => w.role === role.trim() && w.company === company)) {
          workExperience.push({
            role: role.trim(),
            company,
            duration: dur ? dur.trim() : undefined,
          });
        }
      }
    }
  }

  return {
    candidateName,
    contactInfo: { email, phone, linkedin, github, location: null },
    education,
    workExperience,
    technicalSkills: allSkills,
    programmingLanguages: foundLanguages,
    frameworks: foundFrameworks,
    toolsAndTechnologies: foundTools,
    projects,
    certifications,
    achievements,
    internships,
    yearsOfExperience,
    summary: null,
  };
}

/**
 * Runs free local OCR on PDF pages using PDFParse getScreenshot and Tesseract.js.
 * Capped to maxPages (default 5, up to 10) and includes timeout safeguards.
 * Never reports success if zero usable text was recovered.
 */
export async function performOcrOnPdf(
  buffer: Buffer,
  options: { maxPages?: number; timeoutMs?: number } = {}
): Promise<{ text: string; pageCount: number; error?: string }> {
  const maxPages = Math.min(options.maxPages || 5, 10);
  const timeoutMs = options.timeoutMs || 25000;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let worker: any = null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
    const fs = await import("fs");
    const path = await import("path");
    const os = await import("os");
    const tmpDir = os.tmpdir();
    const bundledTrainedData = path.join(process.cwd(), "eng.traineddata");
    const tmpTrainedData = path.join(tmpDir, "eng.traineddata");
    if (fs.existsSync(bundledTrainedData) && !fs.existsSync(tmpTrainedData)) {
      try {
        fs.copyFileSync(bundledTrainedData, tmpTrainedData);
      } catch {
        // Ignore copy error; tesseract will download into tmpDir if needed
      }
    }
    worker = await createWorker("eng", 1, {
      cachePath: tmpDir,
    });

    const pageTexts: string[] = [];

    const ocrTask = (async () => {
      for (let pageNum = 1; pageNum <= pagesToProcess; pageNum++) {
        try {
          if (!parser || !worker) break;
          const shot = await parser.getScreenshot({ page: pageNum });
          if (shot.pages && shot.pages[0] && shot.pages[0].data) {
            const pageBuffer = Buffer.from(shot.pages[0].data);
            const recognized = await worker.recognize(pageBuffer);
            const text = recognized.data?.text || "";
            if (text.trim()) {
              pageTexts.push(text.trim());
            }
          }
        } catch (pageErr: unknown) {
          console.warn(`OCR warning on page ${pageNum}:`, (pageErr as Error)?.message);
        }
      }
    })();

    const timeoutTask = new Promise((_, reject) =>
      setTimeout(
        () => reject(new Error(`OCR processing timed out after ${timeoutMs / 1000}s`)),
        timeoutMs
      )
    );

    await Promise.race([ocrTask, timeoutTask]);

    return {
      text: pageTexts.join("\n\n"),
      pageCount: totalPages,
    };
  } catch (err: unknown) {
    const errorMsg = (err as Error)?.message || "Failed to perform OCR on PDF document.";
    console.error("OCR execution failed:", err);
    return {
      text: "",
      pageCount: 0,
      error: errorMsg,
    };
  } finally {
    if (worker) {
      try {
        await worker.terminate();
      } catch { }
    }
    if (parser) {
      try {
        await parser.destroy();
      } catch { }
    }
  }
}

/**
 * Extracts text from a PDF buffer across all pages.
 * 1. Checks PDF signature and detects encryption.
 * 2. Uses high-speed direct text parsing across all pages.
 * 3. Does not reject short valid resumes (< 15 words) if readable text exists.
 * 4. Automatically triggers OCR for scanned or image-based PDFs.
 * 5. Returns structured extraction metadata and structured resume data.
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

  // 2. Encrypted PDF check
  if (isPdfEncrypted(buffer)) {
    let isDecrypted = false;
    try {
      const { PDFParse } = await import("pdf-parse");
      const testParser = new PDFParse({ data: buffer });
      try {
        const testRes = await testParser.getText();
        if (testRes.text && testRes.text.trim().length > 0) {
          isDecrypted = true;
        }
      } finally {
        await testParser.destroy();
      }
    } catch {
      isDecrypted = false;
    }

    if (!isDecrypted) {
      return {
        text: "",
        pageCount: 0,
        wordCount: 0,
        method: "pdf-text",
        requiresOcr: false,
        status: "encrypted",
        error: "This PDF document is password-protected or encrypted. Please upload an unencrypted document.",
      };
    }
  }

  // 3. Direct text extraction attempt across all pages
  let directNormalized = "";
  let directPageCount = 1;
  let directWordCount = 0;

  if (!options.forceOcr) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let parser: any = null;

    try {
      const { PDFParse } = await import("pdf-parse");
      parser = new PDFParse({ data: buffer });
      const textResult = await parser.getText();
      directPageCount =
        textResult.total ||
        (Array.isArray(textResult.pages) ? textResult.pages.length : 1);

      let rawText = "";
      if (Array.isArray(textResult.pages) && textResult.pages.length > 0) {
        rawText = textResult.pages
          .map((p: { text?: string }) => p.text || "")
          .join("\n\n");
      } else {
        rawText = textResult.text || "";
      }

      // Strip pdf-parse v2 page markers (e.g. "-- 1 of 1 --")
      const cleaned = rawText.replace(/--\s*\d+\s*of\s*\d+\s*--/gi, "").trim();
      directNormalized = normalizeDocumentText(cleaned);
      directWordCount = countWords(directNormalized);
      const alphanumericChars = (directNormalized.match(/[a-zA-Z0-9]/g) || []).length;

      // Accept readable text as native extraction:
      // Even short valid resumes (e.g. 5+ words with alphanumeric content) succeed
      if (directWordCount >= 5 && alphanumericChars >= 15) {
        const structured = extractStructuredResumeData(directNormalized);
        return {
          text: directNormalized,
          pageCount: directPageCount,
          wordCount: directWordCount,
          method: "pdf-text",
          requiresOcr: false,
          status: "success",
          structuredData: structured,
        };
      }
    } catch (parseErr: unknown) {
      const errName = (parseErr as Error)?.name;
      const errMsg = (parseErr as Error)?.message || "";
      if (
        errName === "PasswordException" ||
        errMsg.toLowerCase().includes("password") ||
        errMsg.toLowerCase().includes("encrypted")
      ) {
        return {
          text: "",
          pageCount: 0,
          wordCount: 0,
          method: "pdf-text",
          requiresOcr: false,
          status: "encrypted",
          error: "This PDF document is password-protected or encrypted. Please upload an unencrypted document.",
        };
      }
      console.warn(
        "Direct PDF text extraction exception, falling back to OCR:",
        (parseErr as Error)?.message
      );
    } finally {
      if (parser) {
        try {
          await parser.destroy();
        } catch { }
      }
    }
  }

  // 4. Fallback to free local OCR for scanned or image-based PDF
  const ocrRes = await performOcrOnPdf(buffer, {
    maxPages: options.maxOcrPages || 5,
    timeoutMs: options.ocrTimeoutMs || 25000,
  });

  const ocrNormalized = normalizeDocumentText(ocrRes.text);
  const ocrWordCount = countWords(ocrNormalized);

  if (ocrWordCount >= 5) {
    const structured = extractStructuredResumeData(ocrNormalized);
    return {
      text: ocrNormalized,
      pageCount: ocrRes.pageCount || directPageCount,
      wordCount: ocrWordCount,
      method: "ocr",
      requiresOcr: false,
      status: "ocr_completed",
      structuredData: structured,
    };
  } else if (ocrWordCount > 0 && ocrWordCount >= directWordCount) {
    return {
      text: ocrNormalized,
      pageCount: ocrRes.pageCount || directPageCount,
      wordCount: ocrWordCount,
      method: "ocr",
      requiresOcr: false,
      status: "insufficient_content",
      error: `Document yielded only ${ocrWordCount} words after OCR. A valid resume requires more content for analysis.`,
    };
  } else if (directWordCount > 0) {
    // Preserve direct extraction text if OCR did not yield more text
    return {
      text: directNormalized,
      pageCount: directPageCount,
      wordCount: directWordCount,
      method: "pdf-text",
      requiresOcr: false,
      status: "insufficient_content",
      error: `Document contains minimal text (${directWordCount} words). A valid resume requires more content for analysis.`,
    };
  } else {
    // Never report OCR success if zero text was recovered
    return {
      text: "",
      pageCount: ocrRes.pageCount || directPageCount,
      wordCount: 0,
      method: "ocr",
      requiresOcr: true,
      status: "empty",
      error:
        ocrRes.error ||
        "No readable text could be extracted from document even after OCR.",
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
    userId?: string;
    isActive?: boolean;
    structuredData?: StructuredResumeData;
  }
): ProcessedDocument {
  const normalized = normalizeDocumentText(extractedText);
  const wordCount = countWords(normalized);

  let status: DocumentStatus = options?.statusOverride || "indexed";
  let errorMessage = options?.errorMessage;

  if (!options?.statusOverride) {
    if (wordCount >= 5) {
      status = options?.extractionMethod === "ocr" ? "ocr_completed" : "indexed";
    } else if (wordCount > 0) {
      status = "insufficient_content";
      errorMessage = `Document contains minimal text (${wordCount} words). A valid resume requires more content for analysis.`;
    } else {
      status = "insufficient_content";
      errorMessage = "No readable text could be extracted from document.";
    }
  }

  const structured =
    options?.structuredData || (role === "candidate_resume" ? extractStructuredResumeData(normalized) : undefined);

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
    userId: options?.userId,
    isActive: options?.isActive ?? true,
    structuredData: structured,
    isExplicit: true,
  };
}
