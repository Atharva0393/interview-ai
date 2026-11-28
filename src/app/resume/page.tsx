"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Zap,
  Code,
  Plus,
  X,
  Brain,
  AlertCircle,
  Loader2,
  RefreshCw,
  Info,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useToast } from "@/components/ui/toast";
import { DocumentUploader } from "@/components/documents/document-uploader";
import { DocumentList } from "@/components/documents/document-list";
import { DocumentPreviewModal } from "@/components/documents/document-preview-modal";
import { ProcessedDocument, CandidateProfileAnalysis } from "@/lib/types";
import {
  loadSavedDocuments,
  removeDocumentFromStorage,
  saveProfileAnalysis,
  loadSavedProfileAnalysis,
  clearProfileAnalysis,
} from "@/lib/storage-service";

export default function ResumePage() {
  const { addToast } = useToast();
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [inspectDoc, setInspectDoc] = useState<ProcessedDocument | null>(null);
  const [analysis, setAnalysis] = useState<CandidateProfileAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Profile Skills State
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [showAddSkill, setShowAddSkill] = useState(false);

  useEffect(() => {
    const loadedDocs = loadSavedDocuments();
    setDocuments(loadedDocs);

    const resumeDoc = loadedDocs.find((d) => d.role === "candidate_resume");
    const savedAnalysis = loadSavedProfileAnalysis();

    // Only display analysis if a resume document actually exists and has content
    if (resumeDoc && resumeDoc.wordCount >= 5 && savedAnalysis) {
      setAnalysis(savedAnalysis);
      if (savedAnalysis.detectedSkills?.length > 0) {
        setSkills(savedAnalysis.detectedSkills);
      }
    } else if (!resumeDoc) {
      // Clear stale analysis if no resume is currently uploaded
      setAnalysis(null);
      clearProfileAnalysis();
    }
  }, []);

  const handleDocumentProcessed = async (doc: ProcessedDocument) => {
    const updated = loadSavedDocuments();
    setDocuments(updated);

    if (doc.role === "candidate_resume") {
      if (doc.wordCount < 5 || doc.status === "requires_ocr" || doc.status === "insufficient_content") {
        setAnalysis(null);
        clearProfileAnalysis();
        addToast(
          `Resume "${doc.name}" has insufficient extractable text (${doc.wordCount} words). AI analysis paused.`,
          "warning"
        );
      } else {
        triggerAiResumeAnalysis(doc.extractedText, doc.name, doc.id);
      }
    }
  };

  const triggerAiResumeAnalysis = async (resumeText: string, fileName: string, documentId?: string) => {
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/ai/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, fileName, documentId }),
      });

      const data = await res.json();
      if (data.success && data.analysis) {
        setAnalysis(data.analysis);
        saveProfileAnalysis(data.analysis);
        if (data.analysis.detectedSkills?.length > 0) {
          setSkills(data.analysis.detectedSkills);
        }
        if (data.isAiGenerated) {
          addToast("AI Profile Analysis complete via Gemini 2.5 Flash!", "success");
        } else {
          addToast("Profile analyzed using calibrated heuristics (fallback mode).", "info");
        }
      } else {
        throw new Error(data.error || "Failed to analyze resume");
      }
    } catch (err: any) {
      console.error("Resume analysis error:", err);
      addToast(err.message || "Failed to analyze resume with AI", "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRemoveDoc = (docId: string) => {
    const removedDoc = documents.find((d) => d.id === docId);
    const updated = removeDocumentFromStorage(docId);
    setDocuments(updated);

    // If candidate resume was removed, clear the profile analysis
    if (removedDoc?.role === "candidate_resume") {
      setAnalysis(null);
      setSkills([]);
      clearProfileAnalysis();
      addToast("Candidate resume removed. Profile analysis reset.", "info");
    } else {
      addToast("Document removed", "info");
    }
  };

  const handleAddSkill = () => {
    if (newSkillInput.trim() && !skills.includes(newSkillInput.trim())) {
      const updated = [...skills, newSkillInput.trim()];
      setSkills(updated);
      if (analysis) {
        saveProfileAnalysis({ ...analysis, detectedSkills: updated });
      }
      addToast(`Added ${newSkillInput.trim()} to profile`, "success");
      setNewSkillInput("");
      setShowAddSkill(false);
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    const updated = skills.filter((s) => s !== skillToRemove);
    setSkills(updated);
    if (analysis) {
      saveProfileAnalysis({ ...analysis, detectedSkills: updated });
    }
    addToast(`Removed ${skillToRemove}`, "info");
  };

  const resumeDoc = documents.find((d) => d.role === "candidate_resume");
  const hasInsufficientResume = Boolean(
    resumeDoc && (resumeDoc.wordCount < 5 || resumeDoc.status === "insufficient_content" || resumeDoc.status === "requires_ocr")
  );

  return (
    <AppShell>
      <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in duration-300">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-[#0879C9] text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
              <span>Step 1: Document Upload & AI Profiling</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
              Candidate Profile & Knowledge Base
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Upload resumes, job descriptions, and reference documents to power real-time AI interview preparation.
            </p>
          </div>

          {/* Quick Action Info Badge */}
          <div className="flex items-center gap-3 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shrink-0 shadow-sm">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div className="text-xs">
              <span className="text-slate-500 font-medium">Documents Indexed: </span>
              <span className="text-slate-900 font-black">{documents.length} Files</span>
            </div>
          </div>
        </div>

        {/* Main Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT SECTION — MULTI-ROLE DOCUMENT UPLOADER (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <DocumentUploader
              defaultRole="candidate_resume"
              onDocumentProcessed={handleDocumentProcessed}
              onInspectDocument={(doc) => setInspectDoc(doc)}
            />

            {/* Document Registry List */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
                <span>Active Documents ({documents.length})</span>
                {documents.length > 0 && (
                  <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    RAG Ready
                  </span>
                )}
              </h3>
              <DocumentList
                documents={documents}
                onRemove={handleRemoveDoc}
                onPreview={(doc) => setInspectDoc(doc)}
              />
            </div>
          </div>

          {/* RIGHT SECTION — CANDIDATE PROFILE ANALYSIS (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* STATE 1: NO RESUME UPLOADED */}
            {!resumeDoc && (
              <div className="p-8 rounded-3xl bg-white border border-stone-200/80 shadow-2xs text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-stone-100 border border-stone-200 flex items-center justify-center mx-auto text-slate-400">
                  <FileText className="w-7 h-7" />
                </div>
                <div className="space-y-1.5 max-w-sm mx-auto">
                  <h3 className="text-base font-bold text-slate-900">No Candidate Resume Uploaded</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Upload your resume (PDF, DOCX, TXT, or MD) using the panel on the left to extract skills,
                    job experience, and generate your candidate profile.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-stone-50 border border-stone-200 text-left text-xs text-slate-600 space-y-1.5 max-w-md mx-auto">
                  <div className="font-bold text-slate-900 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-slate-700" />
                    Supported Features:
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-500">
                    <li>Native text extraction for digital PDFs</li>
                    <li>Built-in OCR fallback for scanned or image-based PDFs</li>
                    <li>DOCX, Markdown, and plain text support</li>
                    <li>Zero false profile analysis on blank documents</li>
                  </ul>
                </div>
              </div>
            )}

            {/* STATE 2: RESUME UPLOADED BUT HAS INSUFFICIENT / UNREADABLE CONTENT */}
            {hasInsufficientResume && (
              <div className="p-8 rounded-3xl bg-white border border-amber-200/80 shadow-2xs space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900">
                      Insufficient Extractable Content in Resume
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      &ldquo;{resumeDoc?.name}&rdquo; produced only{" "}
                      <span className="font-mono font-bold text-amber-900">{resumeDoc?.wordCount} words</span>.
                      A valid candidate profile analysis requires extractable resume content.
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 space-y-2">
                  <div className="font-bold">Why did this happen?</div>
                  <ul className="list-disc list-inside space-y-1 text-[11px] text-amber-800">
                    <li>The PDF may be completely blank or contain corrupted stream data.</li>
                    <li>The document may be a low-resolution scan that failed OCR extraction.</li>
                    <li>The file might only contain vector graphics without an encoded text layer.</li>
                  </ul>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => resumeDoc && handleRemoveDoc(resumeDoc.id)}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-black transition-colors cursor-pointer"
                  >
                    Remove & Upload Another File
                  </button>
                  {resumeDoc && (
                    <button
                      type="button"
                      onClick={() => setInspectDoc(resumeDoc)}
                      className="px-4 py-2 rounded-xl border border-stone-300 bg-white text-slate-700 text-xs font-bold hover:bg-stone-50 transition-colors cursor-pointer"
                    >
                      Inspect Extracted Text ({resumeDoc.wordCount} words)
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* STATE 3: ANALYZING RESUME IN PROGRESS */}
            {isAnalyzing && (
              <div className="p-12 rounded-3xl bg-white border border-stone-200/80 shadow-2xs text-center space-y-4">
                <Loader2 className="w-8 h-8 animate-spin text-slate-900 mx-auto" />
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900">Analyzing Candidate Resume...</h3>
                  <p className="text-xs text-slate-500">
                    Extracting technical competencies, career experience, and strengths from &ldquo;{resumeDoc?.name}&rdquo;.
                  </p>
                </div>
              </div>
            )}

            {/* STATE 4: GENUINE ANALYSIS DISPLAY */}
            {!isAnalyzing && analysis && resumeDoc && !hasInsufficientResume && (
              <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-slate-900 text-white">
                      <Zap className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-slate-900">AI Candidate Profile Analysis</h2>
                      <p className="text-xs text-slate-500 font-normal">
                        Based on &ldquo;{analysis.fileName || resumeDoc.name}&rdquo; ({resumeDoc.wordCount} words)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    {analysis.source === "gemini" ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-emerald-600" />
                        Gemini 2.5 Flash
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 border border-stone-300 text-[10px] font-bold flex items-center gap-1">
                        <Brain className="w-3 h-3 text-stone-500" />
                        Calibrated Fallback
                      </span>
                    )}

                    <span className="px-3 py-1 rounded-full bg-stone-100 text-slate-900 border border-stone-300 text-xs font-bold">
                      {analysis.targetRole}
                    </span>
                  </div>
                </div>

                {/* Candidate Contact & Identity Header if Structured */}
                {(resumeDoc.structuredData?.candidateName || resumeDoc.structuredData?.contactInfo?.email) && (
                  <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#092C4C]">
                        {resumeDoc.structuredData.candidateName || "Candidate"}
                      </span>
                      {resumeDoc.structuredData.contactInfo.email && (
                        <span className="text-slate-600 font-mono text-[11px]">
                          ({resumeDoc.structuredData.contactInfo.email})
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-slate-600">
                      {resumeDoc.structuredData.contactInfo.phone && (
                        <span>{resumeDoc.structuredData.contactInfo.phone}</span>
                      )}
                      {resumeDoc.structuredData.contactInfo.github && (
                        <span className="font-mono text-slate-700">{resumeDoc.structuredData.contactInfo.github}</span>
                      )}
                      {resumeDoc.structuredData.contactInfo.linkedin && (
                        <span className="font-mono text-[#0879C9]">{resumeDoc.structuredData.contactInfo.linkedin}</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Extracted Profile Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Resume Match Score
                    </span>
                    <span className="text-base font-extrabold text-emerald-800">
                      {analysis.score}% Match
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Primary Target Role
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 truncate block">
                      {analysis.targetRole}
                    </span>
                  </div>

                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Est. Experience
                    </span>
                    <span className="text-sm font-extrabold text-slate-800">
                      {analysis.workExperienceYears} Years
                    </span>
                  </div>
                </div>

                {/* Core Technical Skills */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Code className="w-3.5 h-3.5 text-slate-900" />
                      Detected Technical Skills ({skills.length})
                    </h3>

                    <button
                      onClick={() => setShowAddSkill(!showAddSkill)}
                      className="text-[11px] font-bold text-slate-900 hover:text-black flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Skill</span>
                    </button>
                  </div>

                  {/* Add Custom Skill Input Form */}
                  {showAddSkill && (
                    <div className="flex items-center gap-2 p-2 rounded-xl bg-stone-50 border border-stone-300">
                      <input
                        type="text"
                        placeholder="e.g. Redux Toolkit, WebSockets..."
                        value={newSkillInput}
                        onChange={(e) => setNewSkillInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleAddSkill()}
                        className="flex-1 bg-transparent px-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none"
                      />
                      <button
                        onClick={handleAddSkill}
                        className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-black text-white text-xs font-bold cursor-pointer"
                      >
                        Add
                      </button>
                      <button
                        onClick={() => setShowAddSkill(false)}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Skill Chips */}
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 text-slate-900 border border-stone-300 text-xs font-semibold group hover:border-slate-500 transition-colors"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>{skill}</span>
                        <button
                          onClick={() => handleRemoveSkill(skill)}
                          className="opacity-0 group-hover:opacity-100 hover:text-red-600 transition-opacity ml-1 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Strengths & Recommendations */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Brain className="w-3.5 h-3.5 text-emerald-600" />
                      Profile Strengths
                    </span>
                    <ul className="space-y-1 text-slate-600 font-normal">
                      {(analysis.strengths || ["Hands-on technical stack experience"]).map((str, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-1.5">
                          <span className="text-emerald-600">•</span>
                          <span>{str}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-slate-900" />
                      Recommended Focus
                    </span>
                    <ul className="space-y-1 text-slate-600 font-normal">
                      {(analysis.recommendations || ["Quantify STAR behavioral outcomes"]).map((rec, rIdx) => (
                        <li key={rIdx} className="flex items-start gap-1.5">
                          <span className="text-slate-900">•</span>
                          <span>{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Re-analyze Action */}
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => triggerAiResumeAnalysis(resumeDoc.extractedText, resumeDoc.name, resumeDoc.id)}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Re-analyze Profile</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Text Inspection Modal */}
        <DocumentPreviewModal doc={inspectDoc} onClose={() => setInspectDoc(null)} />

        {/* Primary Action CTA Footer */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Candidate Profile & Knowledge Base Ready
            </h3>
            <p className="text-xs text-slate-500 font-normal">
              Proceed to generate role-calibrated questions and review pre-session interview plans.
            </p>
          </div>

          <Link
            href="/interview/setup"
            className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] text-xs font-black shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <span>Continue to Question Generation & Setup</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}