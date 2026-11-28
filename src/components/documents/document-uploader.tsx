"use client";

import React, { useState, useRef } from "react";
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2, X, FileCheck, Layers } from "lucide-react";
import { DocumentRole, ProcessedDocument } from "@/lib/types";
import { validateDocumentFile } from "@/lib/document-processing";
import { saveDocumentToStorage } from "@/lib/storage-service";
import { useToast } from "@/components/ui/toast";

interface DocumentUploaderProps {
  defaultRole?: DocumentRole;
  interviewId?: string;
  onDocumentProcessed?: (doc: ProcessedDocument) => void;
  onInspectDocument?: (doc: ProcessedDocument) => void;
  className?: string;
}

const ROLE_LABELS: Record<DocumentRole, { label: string; desc: string }> = {
  candidate_resume: {
    label: "Candidate Resume",
    desc: "Primary candidate resume for skill extraction and background context",
  },
  job_description: {
    label: "Target Job Description",
    desc: "Job posting requirements, qualifications, and role responsibilities",
  },
  interviewer_background: {
    label: "Interviewer Profile",
    desc: "Interviewer background, role, or preferred technical domain",
  },
  technical_docs: {
    label: "Technical Architecture Specs",
    desc: "System design diagrams, RFCs, API docs, or code guidelines",
  },
  company_guidelines: {
    label: "Company Interview Rubric",
    desc: "Hiring criteria, STAR behavioral rubrics, or culture values",
  },
  knowledge_base: {
    label: "Knowledge Base Reference",
    desc: "Domain reference material, technical questions, or study notes",
  },
};

export function DocumentUploader({
  defaultRole = "candidate_resume",
  interviewId,
  onDocumentProcessed,
  onInspectDocument,
  className = "",
}: DocumentUploaderProps) {
  const [selectedRole, setSelectedRole] = useState<DocumentRole>(defaultRole);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [lastUploadedDoc, setLastUploadedDoc] = useState<ProcessedDocument | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { addToast } = useToast();

  const handleFileSelect = (file: File) => {
    setErrorMsg(null);
    const validation = validateDocumentFile(file);
    if (!validation.valid) {
      setErrorMsg(validation.error || "Invalid file.");
      addToast(validation.error || "Invalid file.", "error");
      return;
    }
    setSelectedFile(file);
    uploadAndProcessFile(file);
  };

  const [processingStateText, setProcessingStateText] = useState<string>("Uploading document...");

  const uploadAndProcessFile = async (file: File) => {
    setIsUploading(true);
    setUploadProgress(20);
    setProcessingStateText("Uploading document...");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("role", selectedRole);
      if (interviewId) {
        formData.append("interviewId", interviewId);
      }

      setUploadProgress(50);
      setProcessingStateText(
        file.name.endsWith(".pdf")
          ? "Extracting PDF text (running OCR if scanned)..."
          : "Extracting document text..."
      );

      const res = await fetch("/api/documents/parse", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      setUploadProgress(100);

      if (!res.ok) {
        throw new Error(data.errorMessage || data.error || "Failed to process document");
      }

      if (data.document) {
        const doc: ProcessedDocument = data.document;
        saveDocumentToStorage(doc);
        setLastUploadedDoc(doc);

        if (data.processingStatus === "ocr_completed") {
          addToast(`OCR completed: extracted ${doc.wordCount} words from "${doc.name}"`, "success");
        } else if (doc.status === "requires_ocr") {
          addToast("PDF text minimal or blank. Document requires OCR.", "warning");
        } else if (doc.status === "insufficient_content" || doc.wordCount === 0) {
          addToast(`Document contains insufficient content (${doc.wordCount} words).`, "warning");
        } else {
          addToast(`Successfully processed "${doc.name}" (${doc.wordCount} words extracted)`, "success");
        }

        if (onDocumentProcessed) {
          onDocumentProcessed(doc);
        }
      } else {
        throw new Error(data.errorMessage || "Failed to extract text from document");
      }

      setSelectedFile(null);
    } catch (err: any) {
      console.error("Upload error:", err);
      setErrorMsg(err.message || "Error processing document");
      addToast(err.message || "Failed to process document", "error");
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className={`p-6 rounded-3xl bg-white border border-stone-200/80 shadow-2xs space-y-4 ${className}`}>
      {/* Role Selection Tabs */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-slate-700" />
          <span>Document Type / Role</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {(Object.keys(ROLE_LABELS) as DocumentRole[]).map((roleKey) => (
            <button
              key={roleKey}
              type="button"
              onClick={() => setSelectedRole(roleKey)}
              className={`p-2.5 rounded-xl border text-left transition-all text-xs font-medium cursor-pointer ${
                selectedRole === roleKey
                  ? "bg-[#0879C9] text-white border-[#0879C9] shadow-sm font-bold"
                  : "bg-[#F8FAFC] text-slate-700 border-slate-200 hover:border-[#0879C9]/50"
              }`}
            >
              <div className="truncate">{ROLE_LABELS[roleKey].label}</div>
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 italic">
          {ROLE_LABELS[selectedRole].desc}
        </p>
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`p-8 rounded-3xl border-2 border-dashed text-center transition-all cursor-pointer space-y-3 ${
          isDragging
            ? "border-[#0879C9] bg-sky-50"
            : "border-slate-300 hover:border-[#0879C9]/60 bg-[#F8FAFC]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx,.txt,.md"
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files[0]) {
              handleFileSelect(e.target.files[0]);
            }
          }}
        />

        <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-[#0879C9] flex items-center justify-center mx-auto shadow-sm">
          {isUploading ? (
            <Loader2 className="w-6 h-6 animate-spin text-[#0879C9]" />
          ) : (
            <Upload className="w-6 h-6 text-[#0879C9]" />
          )}
        </div>

        {isUploading ? (
          <div className="space-y-2 max-w-xs mx-auto">
            <p className="text-xs font-bold text-slate-900">
              {processingStateText}
            </p>
            <p className="text-[10px] text-slate-500 truncate">
              &ldquo;{selectedFile?.name}&rdquo;
            </p>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0879C9] to-[#C7FF4D] transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-900">
              Click to browse or drag & drop documents here
            </p>
            <p className="text-[11px] text-slate-500 font-normal">
              Supports PDF, DOCX, TXT, and Markdown (up to 10MB)
            </p>
          </div>
        )}
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-medium flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => setErrorMsg(null)}
            className="text-red-600 hover:text-red-900 cursor-pointer p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Extraction Confirmation Banner */}
      {lastUploadedDoc && !isUploading && (
        <div className="p-4 rounded-2xl bg-emerald-50/90 border border-emerald-200 space-y-3 animate-in fade-in duration-200">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="p-1.5 rounded-lg bg-emerald-600 text-white shrink-0 mt-0.5">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-emerald-950">
                    Document Extracted Successfully
                  </span>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    {lastUploadedDoc.extractionMethod === "ocr"
                      ? "TESSERACT LOCAL OCR"
                      : lastUploadedDoc.extractionMethod === "docx"
                      ? "DOCX ENGINE"
                      : lastUploadedDoc.extractionMethod === "markdown"
                      ? "MARKDOWN PARSER"
                      : lastUploadedDoc.extractionMethod === "txt"
                      ? "TEXT PARSER"
                      : "NATIVE PDF TEXT"}
                  </span>
                </div>
                <p className="text-[11px] text-emerald-900">
                  Extracted <span className="font-bold">{lastUploadedDoc.wordCount.toLocaleString()} words</span>
                  {lastUploadedDoc.pageCount ? ` across ${lastUploadedDoc.pageCount} page${lastUploadedDoc.pageCount > 1 ? "s" : ""}` : ""} from &ldquo;{lastUploadedDoc.name}&rdquo;.
                </p>
                {lastUploadedDoc.structuredData?.candidateName && (
                  <p className="text-[11px] text-emerald-800 font-medium">
                    Candidate: <span className="font-bold">{lastUploadedDoc.structuredData.candidateName}</span>
                    {lastUploadedDoc.structuredData.contactInfo.email && ` • ${lastUploadedDoc.structuredData.contactInfo.email}`}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLastUploadedDoc(null)}
              className="text-emerald-700 hover:text-emerald-950 p-1 rounded-lg cursor-pointer"
              title="Dismiss confirmation"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-emerald-200/70">
            {onInspectDocument && (
              <button
                type="button"
                onClick={() => onInspectDocument(lastUploadedDoc)}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <FileCheck className="w-3.5 h-3.5" />
                <span>Inspect Extracted Text</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-900 text-xs font-semibold transition-colors cursor-pointer"
            >
              Upload Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
