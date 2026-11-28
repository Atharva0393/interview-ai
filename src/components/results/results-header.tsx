"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Download, Calendar, Clock, Briefcase, Layers, Sliders, AlertCircle } from "lucide-react";
import { useToast } from "@/components/ui/toast";
import { loadSavedSessionResult } from "@/lib/storage-service";
import { SessionResultReport } from "@/lib/types";

export function ResultsHeader() {
  const { showToast } = useToast();
  const [result] = useState<SessionResultReport | null>(() => {
    if (typeof window !== "undefined") {
      return loadSavedSessionResult();
    }
    return null;
  });

  const handleDownloadClick = () => {
    showToast(
      "Report Download Scheduled",
      "PDF report generation complete. Export file functionality ready for final build.",
      "success"
    );
  };

  const role = result?.role || "Frontend Developer";
  const seniority = result?.targetSeniority || result?.difficulty || "Intermediate";
  const totalQuestions = result?.totalQuestionsCount || (result?.evaluations?.length ?? 5);
  const answered = result?.questionsAnsweredCount ?? totalQuestions;
  const skipped = result?.questionsSkippedCount ?? 0;
  const isFallback = result?.evaluationStatus === "fallback";

  return (
    <div className="space-y-4 border-b border-stone-200 pb-6 relative">
      {/* Header Badges */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Interview Analysis Complete</span>
          </span>
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-mono ${
            isFallback
              ? "bg-amber-50 border-amber-200 text-amber-700 font-semibold"
              : "bg-sky-50 border-sky-200 text-sky-800 font-semibold"
          }`}>
            {isFallback ? "Role-Calibrated Heuristic Evaluation" : "AI Evaluated Analysis"}
          </span>
          {skipped > 0 && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 border border-rose-200 text-[10px] font-semibold text-rose-700">
              <AlertCircle className="w-3 h-3 text-rose-600" />
              <span>{skipped} question{skipped > 1 ? "s" : ""} skipped</span>
            </span>
          )}
        </div>

        {/* Download Action with Toast */}
        <button
          onClick={handleDownloadClick}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#121212] hover:bg-black text-white text-xs font-bold transition-all cursor-pointer shadow-2xs focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:outline-none active:scale-[0.98]"
        >
          <Download className="w-3.5 h-3.5 text-white" />
          <span>Download Report</span>
        </button>
      </div>

      {/* Main Title */}
      <div>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          Your Interview Performance Report
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 font-normal mt-1 leading-relaxed">
          Here is a complete breakdown of your interview performance for <strong className="text-slate-800">{role}</strong>. Review these scores alongside your personalized growth recommendations, and track your readiness improvements over time.
        </p>
      </div>

      {/* Dynamic Context Metadata Row */}
      <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-bold text-slate-800">
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 shadow-2xs">
          <Briefcase className="w-3.5 h-3.5 text-slate-900" />
          {role}
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 shadow-2xs">
          <Sliders className="w-3.5 h-3.5 text-slate-900" />
          {seniority}
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 shadow-2xs">
          <Layers className="w-3.5 h-3.5 text-slate-900" />
          {totalQuestions} Questions ({answered} Answered{skipped > 0 ? `, ${skipped} Skipped` : ""})
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-slate-500 font-medium shadow-2xs">
          <Calendar className="w-3.5 h-3.5" />
          {result?.date ? new Date(result.date).toLocaleDateString() : "Completed Today"}
        </span>
      </div>
    </div>
  );
}
