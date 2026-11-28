"use client";

import React from "react";
import Link from "next/link";
import { RotateCcw, History, Award, ArrowRight, ShieldCheck } from "lucide-react";

export function ResultsSummary() {
  return (
    <div className="p-6 sm:p-10 rounded-3xl bg-gradient-to-br from-[#092C4C] via-[#073B68] to-[#0879C9] text-white shadow-xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-[#C7FF4D] text-xs font-bold uppercase tracking-wider">
            <Award className="w-3.5 h-3.5" />
            <span>Summary & Action Plan</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            You&apos;re Building Strong Interview Readiness
          </h3>

          <p className="text-xs sm:text-sm text-sky-100/90 leading-relaxed font-normal">
            Your technical foundation is solid. Continue practicing structured STAR communication and confident vocal delivery to further improve your interview performance.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white/10 border border-white/20 text-center shrink-0 space-y-1">
          <span className="text-[10px] font-bold text-sky-200 uppercase tracking-wider block">
            Overall Score
          </span>
          <div className="text-3xl font-black text-[#C7FF4D]">84%</div>
          <span className="text-[11px] font-bold text-white block">
            Focus: Confidence & STAR Pacing
          </span>
        </div>
      </div>

      <div className="pt-4 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link
          href="/history"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-colors"
        >
          <History className="w-4 h-4 text-[#C7FF4D]" />
          <span>View Performance History</span>
        </Link>

        <Link
          href="/interview/setup"
          className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] text-xs font-black shadow-lg shadow-black/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Practice Again</span>
        </Link>
      </div>
    </div>
  );
}
