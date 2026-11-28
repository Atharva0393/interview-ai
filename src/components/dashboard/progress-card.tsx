import React from "react";
import { Target } from "lucide-react";
import { SkillProgressItem } from "@/lib/mock-data";

interface ProgressCardProps {
  items: SkillProgressItem[];
}

export function ProgressCard({ items }: ProgressCardProps) {
  return (
    <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200/90 shadow-sm space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#0879C9] flex items-center justify-center border border-sky-100">
            <Target className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight">Skill Progress</h2>
            <p className="text-xs text-slate-500 font-normal">Identified by automated AI evaluation</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {items.map((item) => {
          const isHigh = item.score >= 80;
          return (
            <div key={item.id} className="group border-b border-slate-100 pb-3.5 last:border-b-0 last:pb-0">
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-slate-800 flex items-center gap-2 group-hover:text-[#0879C9] transition-colors">
                  {item.name}
                </span>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-black ${
                      isHigh
                        ? "text-emerald-800 bg-emerald-50 border-emerald-200"
                        : "text-[#0879C9] bg-sky-50 border-sky-200"
                    }`}
                  >
                    {item.status}
                  </span>
                  <span className="text-slate-900 font-black">{item.score}%</span>
                </div>
              </div>

              {/* Progress bar container */}
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
                <div
                  className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-[#0879C9] to-[#C7FF4D]"
                  style={{ width: `${item.score}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
