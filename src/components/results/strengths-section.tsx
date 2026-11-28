"use client";

import React, { useState, useEffect } from "react";
import { CheckCircle2, Award, Code, MessageSquare, Zap } from "lucide-react";
import { loadSavedSessionResult } from "@/lib/storage-service";
import { SessionResultReport } from "@/lib/types";

export function StrengthsSection() {
  const [result] = useState<SessionResultReport | null>(() => {
    if (typeof window !== "undefined") {
      return loadSavedSessionResult();
    }
    return null;
  });

  const rawStrengths = result?.strengths && result.strengths.length > 0
    ? result.strengths.map((str, idx) => ({
        title: `Demonstrated Strength ${idx + 1}`,
        desc: str,
        icon: idx % 2 === 0 ? Code : MessageSquare,
      }))
    : [
        {
          title: "Strong Technical Foundation",
          desc: `Demonstrated understanding of core competencies for ${result?.role || "this role"}.`,
          icon: Code,
        },
        {
          title: "Clear Communication",
          desc: "Explanations were structured and easy to follow.",
          icon: MessageSquare,
        },
      ];

  return (
    <div className="p-6 rounded-2xl bg-white border border-[#e5e3de] shadow-2xs space-y-4">
      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <Award className="w-4 h-4 text-emerald-600" />
        Your Key Strengths
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {rawStrengths.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Icon className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{item.title}</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed font-normal">{item.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
