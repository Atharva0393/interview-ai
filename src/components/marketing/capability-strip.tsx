"use client";

import React from "react";
import {
  Sparkles,
  FileCheck2,
  Video,
  BarChart3,
  Brain,
  MessageSquare,
  ShieldCheck,
  Zap,
} from "lucide-react";

const CAPABILITIES = [
  { icon: Sparkles, label: "AI-Powered Practice" },
  { icon: FileCheck2, label: "Resume Intelligence" },
  { icon: Video, label: "Real-Time Feedback" },
  { icon: BarChart3, label: "Technical Evaluation" },
  { icon: MessageSquare, label: "Communication Analysis" },
  { icon: Brain, label: "Interview Insights" },
  { icon: ShieldCheck, label: "STAR Structuring" },
  { icon: Zap, label: "Voice Telemetry" },
];

export function CapabilityStrip() {
  return (
    <div className="w-full py-8 sm:py-10 border-b border-slate-200/80 bg-white overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-3 text-center">
        <span className="text-[11px] font-extrabold tracking-widest uppercase text-slate-400">
          Integrated Capabilities
        </span>
      </div>
      <div className="relative w-full flex overflow-x-hidden mask-linear-fade">
        <div className="animate-marquee flex items-center gap-12 sm:gap-16 whitespace-nowrap py-2 text-slate-500 font-bold text-xs sm:text-sm">
          {CAPABILITIES.concat(CAPABILITIES).map((cap, idx) => {
            const Icon = cap.icon;
            return (
              <div
                key={idx}
                className="flex items-center gap-2.5 opacity-70 hover:opacity-100 transition-opacity"
              >
                <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="tracking-tight text-slate-800">{cap.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

