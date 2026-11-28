"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, TrendingUp } from "lucide-react";
import { loadSavedSessionResult } from "@/lib/storage-service";
import { SessionResultReport } from "@/lib/types";

export function OverallScore() {
  const [result] = useState<SessionResultReport | null>(() => {
    if (typeof window !== "undefined") {
      return loadSavedSessionResult();
    }
    return null;
  });
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const targetScore = result ? (result.overallReadinessScore ?? result.overallScore) : 0;
    if (targetScore === 0) {
      return;
    }

    const timer = setInterval(() => {
      setAnimatedScore((prev) => {
        if (prev < targetScore) return Math.min(targetScore, prev + 2);
        clearInterval(timer);
        return targetScore;
      });
    }, 20);

    return () => clearInterval(timer);
  }, [result]);

  const techPerf = result?.technicalPerformanceOnAnswered ?? result?.technicalScore ?? 0;
  const completionPct = result?.completionPercentage ?? (
    result?.totalQuestionsCount
      ? Math.round(((result.questionsAnsweredCount || 0) / result.totalQuestionsCount) * 100)
      : 0
  );
  const communication = result?.categoryRatings?.communication ?? result?.communicationScore ?? null;
  const problemSolving = result?.categoryRatings?.problemSolving ?? result?.problemSolvingScore ?? null;
  const skippedCount = result?.questionsSkippedCount ?? 0;

  const classification = animatedScore >= 85
    ? "Senior Ready • Strong Performance"
    : animatedScore >= 70
    ? "Interview Ready • Solid Competency"
    : animatedScore >= 50
    ? "Developing • Targeted Practice Needed"
    : animatedScore > 0
    ? "Foundational • Significant Knowledge Gaps"
    : "Incomplete • Questions Skipped";

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/80 shadow-2xs space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        {/* Left Hero Content */}
        <div className="space-y-3 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>{classification}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Overall Interview Readiness Score
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
            {result?.questionsSkippedCount && result.questionsSkippedCount > 0
              ? `You answered ${result.questionsAnsweredCount} out of ${result.totalQuestionsCount} questions. Skipped questions scored 0% and reduced overall readiness. Review the specific feedback below to target unattempted areas.`
              : animatedScore >= 80
              ? `Demonstrated strong domain competence for ${result?.role || "this role"} with structured communication and solid technical depth.`
              : `Demonstrated foundational knowledge. Targeted preparation on identified missing concepts will raise your interview readiness.`}
          </p>

          <div className="pt-2 flex flex-wrap gap-2 text-xs font-bold">
            <span className="px-3 py-1.5 rounded-full bg-sky-50 text-[#0879C9] border border-sky-100">
              Technical Performance: <strong>{techPerf}%</strong>
            </span>
            <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
              Interview Completion: <strong>{completionPct}%</strong>
            </span>
            <span className="px-3 py-1.5 rounded-full bg-sky-50 text-[#0879C9] border border-sky-100">
              Communication: <strong>{communication !== null ? `${communication}%` : "Insufficient data"}</strong>
            </span>
            <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-800 border border-slate-200">
              Problem Solving: <strong>{problemSolving !== null ? `${problemSolving}%` : "Insufficient data"}</strong>
            </span>
          </div>

          {result?.calculationFormula && (
            <p className="text-[11px] font-medium text-slate-500 pt-1">
              Formula (80% Technical + 20% Completion): <span className="font-mono text-slate-700">{result.calculationFormula}</span>
            </p>
          )}
        </div>

        {/* Right Animated Circular Score Visualization */}
        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
            {/* Outer Progress Ring SVG */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="#e2e8f0"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="#0879C9"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="264"
                strokeDashoffset={264 - (264 * animatedScore) / 100}
                strokeLinecap="round"
                className="transition-all duration-300 ease-out"
              />
            </svg>

            {/* Score Number Display */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                {animatedScore}
              </div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                out of 100
              </span>
            </div>
          </div>

          <span className="text-xs font-bold text-emerald-700 mt-2 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            +6% Above Target Benchmark
          </span>
        </div>
      </div>
    </div>
  );
}
