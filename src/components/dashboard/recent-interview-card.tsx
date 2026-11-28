import React from "react";
import Link from "next/link";
import { Clock, ArrowUpRight, CheckCircle2 } from "lucide-react";
import { RecentInterview } from "@/lib/mock-data";

interface RecentInterviewCardProps {
  interview: RecentInterview;
}

export function RecentInterviewCard({ interview }: RecentInterviewCardProps) {
  const isHigh = interview.score >= 85;
  const isMed = interview.score >= 75;

  return (
    <div className="p-6 rounded-3xl bg-white border border-slate-200/90 hover:border-[#0879C9]/40 hover:shadow-md transition-all duration-200 group shadow-sm flex flex-col justify-between">
      <div>
        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 text-[10px] font-black rounded-full bg-[#092C4C] text-white">
                {interview.role}
              </span>
              <span className="text-[11px] text-slate-400 flex items-center gap-1 font-medium">
                <Clock className="w-3 h-3 text-slate-400" />
                {interview.timeAgo}
              </span>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 group-hover:text-[#0879C9] transition-colors">
              {interview.title}
            </h3>
          </div>

          <div
            className={`flex flex-col items-center justify-center px-3.5 py-1.5 rounded-2xl border ${
              isHigh
                ? "bg-[#C7FF4D] text-[#092C4C] border-black/10 font-black"
                : isMed
                ? "bg-sky-50 text-[#0879C9] border-sky-200 font-extrabold"
                : "bg-slate-50 text-slate-700 border-slate-200 font-bold"
            }`}
          >
            <span className="text-[9px] uppercase tracking-wider opacity-80">Score</span>
            <span className="text-lg leading-none mt-0.5">{interview.score}</span>
          </div>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed mb-4 line-clamp-2">
          {interview.feedbackSummary}
        </p>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {interview.tags.map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-0.5 text-[10px] font-semibold rounded-md bg-slate-100 text-slate-700 border border-slate-200/60"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>{interview.questionsCount} Questions • {interview.duration}</span>
        </div>

        <Link
          href="/results"
          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#0879C9] hover:underline transition-colors group/link"
        >
          <span>View Report</span>
          <ArrowUpRight className="w-3.5 h-3.5 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
        </Link>
      </div>
    </div>
  );
}
