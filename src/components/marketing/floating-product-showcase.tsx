"use client";

import React from "react";
import {
  Sparkles,
  Video,
  FileCheck2,
  TrendingUp,
  Brain,
  MessageSquare,
  Volume2,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

export function FloatingProductShowcase() {
  return (
    <div className="w-full relative z-20 mt-12 sm:mt-16 pb-8">
      {/* Perspective Container */}
      <div className="w-full overflow-x-auto pb-6 pt-4 no-scrollbar [-webkit-overflow-scrolling:touch]">
        <div className="flex items-center justify-start lg:justify-center gap-4 sm:gap-5 px-4 min-w-[1020px] lg:min-w-0">
          
          {/* Card 1: AI Question Generator */}
          <div className="w-64 sm:w-72 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/60 shadow-xl transition-all duration-300 hover:scale-[1.03] hover:-translate-y-2 select-none shrink-0 rotate-[-2deg]">
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-stone-100">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-700 tracking-wide uppercase">
                  Adaptive AI Question
                </span>
              </div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-sky-100 text-[#0879C9]">
                Q2 / 5
              </span>
            </div>
            <p className="text-xs font-bold text-slate-900 leading-snug mb-3">
              &quot;How do you optimize database query indexing when handling high-write burst traffic?&quot;
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="px-2 py-0.5 rounded-md bg-stone-100 text-[10px] font-semibold text-slate-600">
                PostgreSQL
              </span>
              <span className="px-2 py-0.5 rounded-md bg-stone-100 text-[10px] font-semibold text-slate-600">
                B-Trees
              </span>
              <span className="px-2 py-0.5 rounded-md bg-stone-100 text-[10px] font-semibold text-slate-600">
                Write Amplification
              </span>
            </div>
          </div>

          {/* Card 2: Resume Intelligence Match (Dark Navy) */}
          <div className="w-64 sm:w-72 bg-[#092C4C] text-white rounded-2xl p-4 sm:p-5 border border-sky-400/20 shadow-2xl transition-all duration-300 hover:scale-[1.03] hover:-translate-y-2 select-none shrink-0 rotate-[-1deg]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#0879C9] flex items-center justify-center text-white">
                  <FileCheck2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-bold leading-none text-white">Resume Match</div>
                  <div className="text-[9px] text-sky-200 mt-0.5">Staff Backend Profile</div>
                </div>
              </div>
              <span className="px-2 py-1 rounded-full bg-[#C7FF4D] text-[#092C4C] font-black text-xs">
                94%
              </span>
            </div>
            <div className="space-y-1.5 my-2">
              <div className="flex justify-between text-[10px] font-medium text-sky-200">
                <span>System Architecture</span>
                <span className="text-[#C7FF4D] font-bold">Strong</span>
              </div>
              <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                <div className="bg-[#C7FF4D] h-full rounded-full w-[94%]" />
              </div>
            </div>
            <p className="text-[10px] text-sky-200/80 pt-1">
              Verified skills: Distributed Systems, Concurrency, Redis, Go
            </p>
          </div>

          {/* Card 3: Live Interview Room with Waveform */}
          <div className="w-72 sm:w-80 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/60 shadow-2xl transition-all duration-300 hover:scale-[1.03] hover:-translate-y-2 select-none shrink-0 z-10 scale-[1.02]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                  <Video className="w-3.5 h-3.5 text-[#C7FF4D]" />
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-900 block leading-tight">Live Mock Session</span>
                  <span className="text-[9px] text-slate-500 font-medium">Webcam & Audio Active</span>
                </div>
              </div>
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[10px] font-extrabold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                LIVE
              </span>
            </div>
            
            {/* Visual Waveform Simulation */}
            <div className="bg-slate-900 rounded-xl p-3 text-white mb-2.5">
              <div className="flex items-center justify-between text-[9px] text-slate-400 mb-2">
                <span className="flex items-center gap-1 font-mono text-emerald-400">
                  <Volume2 className="w-3 h-3 text-emerald-400" /> Speaking Pacing: 138 WPM
                </span>
                <span className="font-mono text-stone-300">00:04:12</span>
              </div>
              <div className="flex items-center justify-center gap-1 h-8">
                {[40, 65, 85, 45, 95, 70, 50, 80, 100, 60, 45, 90, 75, 55, 85, 40].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}%` }}
                    className="w-1 bg-gradient-to-t from-[#0879C9] to-[#C7FF4D] rounded-full transition-all duration-150"
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-600 font-semibold px-1">
              <span>MediaPipe Gaze: Center</span>
              <span className="text-emerald-700 font-bold">0 Fillers</span>
            </div>
          </div>

          {/* Card 4: High Contrast Lime Metric Card */}
          <div className="w-64 sm:w-72 bg-[#C7FF4D] text-[#092C4C] rounded-2xl p-4 sm:p-5 border border-black/10 shadow-xl transition-all duration-300 hover:scale-[1.03] hover:-translate-y-2 select-none shrink-0 rotate-[1deg]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#092C4C]/70">
                Evaluation Report
              </span>
              <Sparkles className="w-4 h-4 text-[#092C4C]" />
            </div>
            <div className="text-3xl sm:text-4xl font-black tracking-tight mb-1 text-[#092C4C]">
              88<span className="text-xl font-bold opacity-60">/100</span>
            </div>
            <p className="text-xs font-bold text-[#092C4C] leading-snug mb-2">
              Senior Readiness Rating
            </p>
            <div className="bg-black/10 rounded-lg p-2 text-[10px] font-semibold text-[#092C4C] leading-relaxed">
              &quot;Excellent STAR structured breakdown with clear engineering trade-offs.&quot;
            </div>
          </div>

          {/* Card 5: Communication Intelligence */}
          <div className="w-64 sm:w-72 bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-white/60 shadow-xl transition-all duration-300 hover:scale-[1.03] hover:-translate-y-2 select-none shrink-0 rotate-[2deg]">
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-stone-100">
              <div className="flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-[#0879C9]" />
                <span className="text-[10px] font-bold text-slate-800 uppercase tracking-wide">
                  Speech Intelligence
                </span>
              </div>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Technical Clarity</span>
                <span className="font-extrabold text-slate-900">92%</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Filler Word Rate</span>
                <span className="font-extrabold text-emerald-600">0.8% (Low)</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Eye Contact Alignment</span>
                <span className="font-extrabold text-[#0879C9]">90%</span>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-stone-100 text-[9px] font-medium text-slate-400">
              Powered by Web Speech API & MediaPipe Vision
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

