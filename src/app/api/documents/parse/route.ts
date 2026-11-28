import { NextResponse } from "next/server";
import mammoth from "mammoth";
import {
  validateDocumentFile,
  extractTextFromPdf,
  createProcessedDocument,
  chunkDocumentText,
  normalizeDocumentText,
  countWords,
  extractStructuredResumeData,
} from "@/lib/document-processing";
import { DocumentRole, DocumentParseResponse } from "@/lib/types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const role = (formData.get("role") as DocumentRole) || "knowledge_base";
    const interviewId = (formData.get("interviewId") as string) || undefined;
    const userId = (formData.get("userId") as string) || undefined;

    if (!file) {
      const response: DocumentParseResponse = {
        success: false,
        processingStatus: "error",
        errorCode: "NO_FILE",
        errorMessage: "No file provided in request.",
      };
      return NextResponse.json(response, { status: 400 });
    }

    // 1. Validate file size & extension
    const validation = validateDocumentFile(file);
    if (!validation.valid) {
      const isTooLarge = file.size > 10 * 1024 * 1024;
      const response: DocumentParseResponse = {
        success: false,
        processingStatus: isTooLarge ? "limit_exceeded" : "unsupported",
        errorCode: isTooLarge ? "FILE_TOO_LARGE" : "UNSUPPORTED_FORMAT",
        errorMessage: validation.error,
      };
      return NextResponse.json(response, { status: 400 });
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    let extractedText = "";
    let extractionMethod: "pdf-text" | "ocr" | "docx" | "txt" | "markdown" = "pdf-text";
    let pageCount: number | undefined = undefined;
    let requiresOcr = false;
    let processingStatus: DocumentParseResponse["processingStatus"] = "success";
    let errorMessage: string | undefined = undefined;
    let structuredData: any = undefined;

    const extension = "." + file.name.split(".").pop()?.toLowerCase();

    // 2. Format-specific extraction
    if (extension === ".pdf" || file.type === "application/pdf") {
      const pdfRes = await extractTextFromPdf(fileBuffer);
      extractedText = pdfRes.text;
      extractionMethod = pdfRes.method;
      pageCount = pdfRes.pageCount;
      requiresOcr = pdfRes.requiresOcr;
      errorMessage = pdfRes.error;
      structuredData = pdfRes.structuredData;

      if (pdfRes.status === "encrypted") {
        const response: DocumentParseResponse = {
          success: false,
          processingStatus: "unsupported",
          errorCode: "ENCRYPTED_PDF",
          errorMessage: pdfRes.error || "This PDF is password-protected or encrypted. Please upload an unencrypted document.",
        };
        return NextResponse.json(response, { status: 400 });
      } else if (pdfRes.status === "success") {
        processingStatus = "success";
      } else if (pdfRes.status === "ocr_completed") {
        processingStatus = "ocr_completed";
      } else if (pdfRes.status === "unsupported") {
        processingStatus = "unsupported";
      } else if (pdfRes.status === "empty") {
        processingStatus = requiresOcr ? "ocr_required" : "empty";
      } else {
        processingStatus = "empty";
      }
    } else if (
      extension === ".docx" ||
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      extractionMethod = "docx";
      try {
        const result = await mammoth.extractRawText({ buffer: fileBuffer });
        extractedText = normalizeDocumentText(result.value || "");
        processingStatus = countWords(extractedText) >= 5 ? "success" : "empty";
        if (processingStatus === "empty") {
          errorMessage = "No usable text found in DOCX file.";
        } else if (role === "candidate_resume") {
          structuredData = extractStructuredResumeData(extractedText);
        }
      } catch (docxErr: any) {
        console.error("DOCX extraction error:", docxErr);
        const response: DocumentParseResponse = {
          success: false,
          processingStatus: "error",
          errorCode: "DOCX_PARSE_FAILED",
          errorMessage: "Failed to extract text from DOCX file.",
        };
        return NextResponse.json(response, { status: 500 });
      }
    } else {
      // .txt, .md, plain text
      extractionMethod = extension === ".md" ? "markdown" : "txt";
      extractedText = normalizeDocumentText(fileBuffer.toString("utf-8"));
      processingStatus = countWords(extractedText) >= 5 ? "success" : "empty";
      if (processingStatus === "empty") {
        errorMessage = "Text file contains empty or insufficient content.";
      } else if (role === "candidate_resume") {
        structuredData = extractStructuredResumeData(extractedText);
      }
    }

    const docId = `doc_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const wordCount = countWords(extractedText);

    // 3. Reject documents with zero usable words
    if (wordCount === 0 || !extractedText.trim()) {
      const failedDoc = createProcessedDocument(
        docId,
        { name: file.name, size: file.size, type: file.type },
        role,
        "",
        {
          statusOverride: requiresOcr ? "requires_ocr" : "insufficient_content",
          errorMessage: errorMessage || "Document contains zero extractable words.",
          interviewId,
          userId,
          extractionMethod,
          pageCount,
          isActive: false,
        }
      );

      const response: DocumentParseResponse = {
        success: false,
        documentId: docId,
        extractedText: "",
        wordCount: 0,
        pageCount,
        extractionMethod,
        requiresOcr,
        processingStatus: requiresOcr ? "ocr_required" : "empty",
        errorCode: requiresOcr ? "OCR_REQUIRED" : "EMPTY_DOCUMENT",
        errorMessage: errorMessage || "Document contains zero extractable words.",
        document: failedDoc,
        passages: [],
      };

      return NextResponse.json(response, { status: 200 });
    }

    // 4. Successful document construction
    // Do not reject short valid resumes
    const statusOverride =
      extractionMethod === "ocr" ? "ocr_completed" : wordCount >= 5 ? "indexed" : "insufficient_content";

    const processedDoc = createProcessedDocument(
      docId,
      { name: file.name, size: file.size, type: file.type },
      role,
      extractedText,
      {
        statusOverride,
        errorMessage: wordCount < 5 ? "Document contains minimal text. More content recommended for AI interview context." : undefined,
        interviewId,
        userId,
        isActive: true,
        extractionMethod,
        pageCount,
        structuredData,
      }
    );

    const passages = chunkDocumentText(docId, file.name, role, processedDoc.extractedText);

    const response: DocumentParseResponse = {
      success: true,
      documentId: docId,
      extractedText: processedDoc.extractedText,
      wordCount: processedDoc.wordCount,
      pageCount,
      extractionMethod,
      requiresOcr: false,
      processingStatus: extractionMethod === "ocr" ? "ocr_completed" : "success",
      document: processedDoc,
      passages,
      structuredData,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error("Document parsing error:", error);
    const response: DocumentParseResponse = {
      success: false,
      processingStatus: "error",
      errorCode: "SERVER_ERROR",
      errorMessage: "An internal error occurred while parsing the document.",
    };
    return NextResponse.json(response, { status: 500 });
  }
}
