"use client";

import React, { useState, useEffect } from "react";
import { AlertTriangle, Target, Layers, Sliders, TrendingUp } from "lucide-react";
import { loadSavedSessionResult } from "@/lib/storage-service";
import { SessionResultReport } from "@/lib/types";

export function ImprovementsSection() {
  const [result] = useState<SessionResultReport | null>(() => {
    if (typeof window !== "undefined") {
      return loadSavedSessionResult();
    }
    return null;
  });

  const rawImprovements = result?.areasForImprovement && result.areasForImprovement.length > 0
    ? result.areasForImprovement.map((imp, idx) => ({
        title: `Target Improvement ${idx + 1}`,
        desc: imp,
        icon: idx % 2 === 0 ? Sliders : Target,
      }))
    : [
        {
          title: "Expand Technical Depth",
          desc: "Detail specific architectural trade-offs, edge cases, and performance considerations.",
          icon: Sliders,
        },
        {
          title: "Include Measurable Metrics",
          desc: "Quantify real-world project results with latency, throughput, or user metrics.",
          icon: Target,
        },
      ];

  return (
    <div className="p-6 rounded-2xl bg-white border border-[#e5e3de] shadow-2xs space-y-4">
      <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-600" />
        Areas to Improve
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {rawImprovements.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-1.5"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Icon className="w-4 h-4 text-amber-600 shrink-0" />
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
