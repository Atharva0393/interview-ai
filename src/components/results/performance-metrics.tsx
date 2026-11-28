"use client";

import React, { useState } from "react";
import { Code, MessageSquare, CheckCircle, Activity, Brain, Layers } from "lucide-react";
import { loadSavedSessionResult } from "@/lib/storage-service";
import { SessionResultReport } from "@/lib/types";

export function PerformanceMetrics() {
  const [result] = useState<SessionResultReport | null>(() => {
    if (typeof window !== "undefined") {
      return loadSavedSessionResult();
    }
    return null;
  });

  const answeredCount = result?.questionsAnsweredCount ?? 0;
  const hasEvidence = Boolean(result && answeredCount > 0);
  const ratings = result?.categoryRatings;

  const techKnowledge = hasEvidence ? (ratings?.technicalKnowledge ?? result?.technicalScore ?? null) : null;
  const problemSolving = hasEvidence ? (ratings?.problemSolving ?? result?.problemSolvingScore ?? null) : null;
  const communication = hasEvidence ? (ratings?.communication ?? result?.communicationScore ?? null) : null;
  const practicalExp = hasEvidence ? (ratings?.practicalExperience ?? null) : null;
  const completionPct = result
    ? (ratings?.interviewCompletion ?? result.completionPercentage ?? 0)
    : null;
  const readiness = result
    ? (ratings?.overallReadiness ?? result.overallReadinessScore ?? result.overallScore ?? 0)
    : null;

  const roleName = result?.role || "Target Role";

  const metricCards: Array<{
    title: string;
    score: number | null;
    insight: string;
    icon: React.ElementType;
  }> = [
    {
      title: "Technical Knowledge",
      score: techKnowledge,
      insight:
        techKnowledge === null
          ? "Insufficient data — answer technical questions to compute rating."
          : techKnowledge >= 80
          ? `Strong grasp of core ${roleName} concepts and architecture.`
          : `Identified growth areas in core ${roleName} principles.`,
      icon: Code,
    },
    {
      title: "Problem Solving",
      score: problemSolving,
      insight:
        problemSolving === null
          ? "Insufficient data — no answered problem-solving evidence."
          : problemSolving >= 80
          ? "Structured technical reasoning and trade-off analysis."
          : "Practice breaking down constraints and edge cases systematically.",
      icon: Brain,
    },
    {
      title: "Communication",
      score: communication,
      insight:
        communication === null
          ? "Insufficient data — no transcript evidence captured."
          : communication >= 80
          ? "Clear explanations with structured terminology."
          : "Work on structured responses and concise phrasing.",
      icon: MessageSquare,
    },
    {
      title: "Practical Experience",
      score: practicalExp,
      insight:
        practicalExp === null
          ? "Insufficient data — provide concrete implementation examples."
          : practicalExp >= 80
          ? "Demonstrated real-world implementation and production awareness."
          : "Ground answers in concrete project architecture and metrics.",
      icon: Layers,
    },
    {
      title: "Interview Completion",
      score: completionPct,
      insight:
        completionPct === null
          ? "Insufficient data."
          : completionPct === 100
          ? "All scheduled interview questions were attempted."
          : `Completed ${result?.questionsAnsweredCount ?? 0} of ${result?.totalQuestionsCount ?? 0} questions.`,
      icon: CheckCircle,
    },
    {
      title: "Overall Readiness",
      score: readiness,
      insight:
        readiness === null
          ? "Insufficient data."
          : result?.calculationFormula || "Weighted combination of Technical Performance (80%) and Completion (20%).",
      icon: Activity,
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
        Detailed Performance Breakdown
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metricCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-5 rounded-2xl bg-white border border-stone-200/80 hover:border-slate-400 transition-all duration-200 space-y-3 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{item.title}</span>
                <div className="p-2 rounded-xl bg-slate-900 text-white">
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-baseline justify-between">
                {item.score !== null ? (
                  <>
                    <div className="text-2xl font-extrabold text-slate-900">{item.score}%</div>
                    <span className="text-[10px] font-semibold text-slate-400">Benchmark: 80%</span>
                  </>
                ) : (
                  <div className="text-sm font-bold text-slate-400">Insufficient data</div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden p-0.5 border border-stone-200">
                <div
                  className="h-full rounded-full bg-slate-900 transition-all duration-500"
                  style={{ width: `${item.score ?? 0}%` }}
                />
              </div>

              <p className="text-xs text-slate-500 leading-relaxed italic font-normal">
                &ldquo;{item.insight}&rdquo;
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
