"use client";

import React from "react";
import Link from "next/link";
import { Play, Award, Sparkles, ArrowRight } from "lucide-react";

export function HistoryCTA() {
  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-[#0879C9] text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            <span>Next Action</span>
          </div>

          <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Keep Building Your Interview Confidence
          </h3>

          <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">
            Consistent practice is helping you improve. Start another mock interview and continue tracking your progress across roles.
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link
          href="/results"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#F8FAFC] hover:bg-slate-100 text-slate-700 text-xs font-bold border border-slate-200 transition-colors shadow-2xs"
        >
          <Award className="w-4 h-4 text-[#0879C9]" />
          <span>Review Latest Feedback</span>
        </Link>

        <Link
          href="/interview/setup"
          className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] text-xs font-black shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Start New Mock Interview</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
