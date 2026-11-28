"use client";

import React from "react";
import { Sparkles, Cpu } from "lucide-react";

interface AIInterviewerProps {
  isPaused: boolean;
}

export function AIInterviewer({ isPaused }: AIInterviewerProps) {
  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        {/* Abstract AI Visual */}
        <div className="relative">
          <div
            className={`w-11 h-11 rounded-2xl bg-[#092C4C] p-0.5 shadow-sm ${
              !isPaused ? "animate-pulse" : ""
            }`}
          >
            <div className="w-full h-full rounded-[14px] bg-[#092C4C] flex items-center justify-center relative overflow-hidden text-[#C7FF4D]">
              <Cpu className="w-5 h-5 text-[#C7FF4D] z-10" />
            </div>
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-white shadow-2xs" />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-extrabold text-slate-900 tracking-tight">InterviewAI</span>
            <span className="px-2.5 py-0.5 text-[10px] font-black bg-[#C7FF4D] text-[#092C4C] rounded-full">
              EVALUATOR MODE
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium flex items-center gap-1 mt-0.5">
            <Sparkles className="w-3 h-3 text-[#0879C9] fill-current" />
            <span>AI Technical Interviewer • Real-time Active</span>
          </p>
        </div>
      </div>

      <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-100 text-xs font-mono font-bold text-[#0879C9]">
        <span className="w-2 h-2 rounded-full bg-[#0879C9] animate-ping" />
        <span>Audio Telemetry Calibrated</span>
      </div>
    </div>
  );
}
