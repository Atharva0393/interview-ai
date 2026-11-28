"use client";

import React from "react";
import { LucideIcon, TrendingUp } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
  trend?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
}: MetricCardProps) {
  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/90 shadow-sm hover:border-[#0879C9]/40 hover:shadow-md transition-all duration-200 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-600 uppercase tracking-wide">{title}</span>
        <div className="w-9 h-9 rounded-xl bg-sky-50 text-[#0879C9] flex items-center justify-center border border-sky-100">
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-baseline justify-between pt-1">
        <div className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{value}</div>
        {trend && (
          <div className="flex items-center gap-1 text-[11px] font-extrabold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <TrendingUp className="w-3 h-3 text-emerald-600" />
            <span>{trend.split(" ")[0]}</span>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-500 font-normal leading-relaxed">{subtitle}</p>
    </div>
  );
}
