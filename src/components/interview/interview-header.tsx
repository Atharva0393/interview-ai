"use client";

import React from "react";
import { Clock, Pause, Play, LogOut, Video } from "lucide-react";

interface InterviewHeaderProps {
  currentQuestionNumber: number;
  totalQuestions: number;
  timerSeconds: number;
  isPaused: boolean;
  onTogglePause: () => void;
  onOpenEndModal: () => void;
}

export function InterviewHeader({
  currentQuestionNumber,
  totalQuestions,
  timerSeconds,
  isPaused,
  onTogglePause,
  onOpenEndModal,
}: InterviewHeaderProps) {
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainder = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainder.toString().padStart(2, "0")}`;
  };

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
      {/* Question Counter & Status */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-[#092C4C] text-[#C7FF4D] flex items-center justify-center font-bold shrink-0 shadow-xs">
          <Video className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-slate-900 tracking-tight">
              Question {currentQuestionNumber} of {totalQuestions}
            </span>
            <span className="px-2.5 py-0.5 text-[10px] font-black bg-[#C7FF4D] text-[#092C4C] rounded-full">
              LIVE SESSION
            </span>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            AI Interview Evaluation & Vocal Telemetry Active
          </p>
        </div>
      </div>

      {/* Timer & Controls */}
      <div className="flex items-center gap-3">
        {/* Countdown Timer */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8FAFC] border border-slate-200">
          <Clock className="w-3.5 h-3.5 text-[#0879C9]" />
          <span className="font-mono text-xs font-black text-slate-900">
            {formatTime(timerSeconds)}
          </span>
        </div>

        {/* Pause/Resume Button */}
        <button
          onClick={onTogglePause}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
        >
          {isPaused ? (
            <>
              <Play className="w-3 h-3 text-emerald-600 fill-current" />
              <span>Resume</span>
            </>
          ) : (
            <>
              <Pause className="w-3 h-3 text-slate-500" />
              <span>Pause</span>
            </>
          )}
        </button>

        {/* End Interview */}
        <button
          onClick={onOpenEndModal}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold transition-colors cursor-pointer"
        >
          <LogOut className="w-3 h-3" />
          <span>Finish Session</span>
        </button>
      </div>
    </div>
  );
}
