"use client";

import React, { useState } from "react";
import {
  X,
  FileText,
  CheckCircle2,
  Copy,
  AlertCircle,
  User,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Code2,
  Award,
  Layers,
  FileCode,
} from "lucide-react";
import { ProcessedDocument } from "@/lib/types";
import { useToast } from "@/components/ui/toast";

interface DocumentPreviewModalProps {
  doc: ProcessedDocument | null;
  onClose: () => void;
}

export function DocumentPreviewModal({ doc, onClose }: DocumentPreviewModalProps) {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<"text" | "structured">("text");

  if (!doc) return null;

  const handleCopyText = () => {
    if (doc.extractedText) {
      navigator.clipboard.writeText(doc.extractedText);
      addToast("Extracted text copied to clipboard", "success");
    }
  };

  const structured = doc.structuredData;
  const hasStructuredData =
    Boolean(structured) &&
    Boolean(
      structured?.candidateName ||
        structured?.contactInfo?.email ||
        (structured?.technicalSkills && structured.technicalSkills.length > 0) ||
        (structured?.programmingLanguages && structured.programmingLanguages.length > 0)
    );

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 selection:bg-stone-800 selection:text-white">
      <div className="bg-white border border-stone-200 rounded-3xl max-w-3xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/80">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#092C4C] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900 truncate max-w-xs sm:max-w-md">
                  {doc.name}
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-stone-200 text-slate-800">
                  {doc.extractionMethod === "ocr"
                    ? "TESSERACT LOCAL OCR"
                    : doc.extractionMethod === "docx"
                    ? "DOCX ENGINE"
                    : doc.extractionMethod === "markdown"
                    ? "MARKDOWN PARSER"
                    : doc.extractionMethod === "txt"
                    ? "TEXT PARSER"
                    : "NATIVE PDF TEXT"}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-normal">
                {doc.role.replace("_", " ").toUpperCase()} • {doc.wordCount.toLocaleString()} words extracted
                {doc.pageCount ? ` • ${doc.pageCount} page${doc.pageCount > 1 ? "s" : ""}` : ""}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyText}
              className="px-3 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-slate-800 text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5 text-slate-700" />
              <span>Copy</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-100 text-slate-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Switcher if Structured Data Exists */}
        {hasStructuredData && (
          <div className="px-6 pt-3 border-b border-stone-200 bg-white flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("text")}
              className={`pb-2.5 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                activeTab === "text"
                  ? "border-[#0879C9] text-[#0879C9]"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>Extracted Text ({doc.wordCount} words)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("structured")}
              className={`pb-2.5 text-xs font-bold flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
                activeTab === "structured"
                  ? "border-[#0879C9] text-[#0879C9]"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Structured Resume Data</span>
            </button>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 flex-1">
          {doc.status === "requires_ocr" && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Scanned PDF detected. This document contains minimal extractable text and requires OCR processing.
              </span>
            </div>
          )}

          {doc.status === "insufficient_content" && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Minimal extractable text detected ({doc.wordCount} words). This document may be blank or heavily scanned.
              </span>
            </div>
          )}

          {doc.status === "ocr_completed" && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Successfully extracted text via Tesseract OCR ({doc.wordCount} words).
              </span>
            </div>
          )}

          {activeTab === "text" || !hasStructuredData ? (
            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-900 block">
                Extracted Text Content
              </label>
              <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-slate-800 font-mono whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto select-text">
                {doc.extractedText || "No readable text extracted."}
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Candidate Info Header */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-[#0879C9]" />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Candidate Profile
                  </span>
                </div>
                <h4 className="text-base font-black text-slate-900">
                  {structured?.candidateName || "Candidate Name Not Specified"}
                </h4>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                  {structured?.contactInfo.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {structured.contactInfo.email}
                    </span>
                  )}
                  {structured?.contactInfo.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {structured.contactInfo.phone}
                    </span>
                  )}
                  {structured?.contactInfo.linkedin && (
                    <span className="font-mono text-[11px] text-[#0879C9]">
                      {structured.contactInfo.linkedin}
                    </span>
                  )}
                  {structured?.contactInfo.github && (
                    <span className="font-mono text-[11px] text-slate-700">
                      {structured.contactInfo.github}
                    </span>
                  )}
                  {structured?.yearsOfExperience !== null && structured?.yearsOfExperience !== undefined && (
                    <span className="font-bold text-slate-800">
                      Experience: {structured.yearsOfExperience} Years
                    </span>
                  )}
                </div>
              </div>

              {/* Categorized Skills */}
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-slate-700" />
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Categorized Skills & Technologies
                  </h4>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {structured?.programmingLanguages && structured.programmingLanguages.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">
                        Languages ({structured.programmingLanguages.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {structured.programmingLanguages.map((lang) => (
                          <span
                            key={lang}
                            className="px-2 py-0.5 rounded-md bg-white border border-stone-300 text-xs font-medium text-slate-800"
                          >
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {structured?.frameworks && structured.frameworks.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">
                        Frameworks & Libraries ({structured.frameworks.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {structured.frameworks.map((fw) => (
                          <span
                            key={fw}
                            className="px-2 py-0.5 rounded-md bg-white border border-stone-300 text-xs font-medium text-slate-800"
                          >
                            {fw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {structured?.toolsAndTechnologies && structured.toolsAndTechnologies.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">
                        Tools, Platforms & DBs ({structured.toolsAndTechnologies.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {structured.toolsAndTechnologies.map((tool) => (
                          <span
                            key={tool}
                            className="px-2 py-0.5 rounded-md bg-white border border-stone-300 text-xs font-medium text-slate-800"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {structured?.technicalSkills && structured.technicalSkills.length > 0 && (
                    <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">
                        General Technical Skills ({structured.technicalSkills.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {structured.technicalSkills.map((sk) => (
                          <span
                            key={sk}
                            className="px-2 py-0.5 rounded-md bg-white border border-stone-300 text-xs font-medium text-slate-800"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Education & Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {structured?.education && structured.education.length > 0 && (
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-[#0879C9]" />
                      Education ({structured.education.length})
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {structured.education.map((edu, idx) => (
                        <li key={idx} className="border-l-2 border-[#0879C9] pl-2">
                          <span className="font-bold block text-slate-900">{edu.degree}</span>
                          {edu.institution && (
                            <span className="text-[11px] text-slate-500 block">
                              {edu.institution} {edu.year ? `(${edu.year})` : ""}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {structured?.workExperience && structured.workExperience.length > 0 && (
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-[#0879C9]" />
                      Experience ({structured.workExperience.length})
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {structured.workExperience.map((exp, idx) => (
                        <li key={idx} className="border-l-2 border-slate-400 pl-2">
                          <span className="font-bold block text-slate-900">{exp.role}</span>
                          <span className="text-[11px] text-slate-500 block">
                            {exp.company} {exp.duration ? `• ${exp.duration}` : ""}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Certifications & Achievements */}
              {((structured?.certifications && structured.certifications.length > 0) ||
                (structured?.achievements && structured.achievements.length > 0)) && (
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                  <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-emerald-600" />
                    Certifications & Achievements
                  </span>
                  <div className="flex flex-wrap gap-2 text-xs">
                    {(structured?.certifications || []).map((cert, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-200 font-medium"
                      >
                        {cert}
                      </span>
                    ))}
                    {(structured?.achievements || []).map((ach, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-900 border border-sky-200 font-medium"
                      >
                        {ach}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-stone-200 bg-stone-50 flex items-center justify-between text-xs text-slate-500">
          <span>Role: {doc.role}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-black transition-colors cursor-pointer"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}
