"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Sparkles,
  Play,
  Brain,
  MessageSquare,
  Smile,
  CheckCircle,
  ArrowRight,
  Award,
  Zap,
  FileCheck2,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { MetricCard } from "@/components/dashboard/metric-card";
import { ProgressCard } from "@/components/dashboard/progress-card";
import { RecentInterviewCard } from "@/components/dashboard/recent-interview-card";
import {
  MOCK_USER_PROFILE,
  MOCK_OVERVIEW_METRICS,
  MOCK_SKILL_PROGRESS,
  MOCK_RECENT_INTERVIEWS,
} from "@/lib/mock-data";

export default function DashboardPage() {
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  }, []);

  return (
    <AppShell>
      <div className="space-y-8 animate-in fade-in duration-300">
        
        {/* Welcome / Sky Blue Hero Banner */}
        <div className="relative overflow-hidden p-6 sm:p-10 rounded-[2.5rem] sky-hero-gradient text-white shadow-xl">
          {/* Subtle radial lighting overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/20 via-transparent to-black/10 pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 fill-current text-[#C7FF4D]" />
                <span>AI Interview Readiness Hub</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                {greeting}, {MOCK_USER_PROFILE.name}
              </h1>
              <p className="text-white/90 text-sm sm:text-base leading-relaxed font-normal">
                Your next interview starts with preparation. Your target role readiness is calibrated at{" "}
                <span className="text-[#C7FF4D] font-extrabold">{MOCK_OVERVIEW_METRICS.overallReadiness}%</span> across technical depth and STAR communication.
              </p>
            </div>

            {/* Primary Action CTA */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <Link
                href="/interview/setup"
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full font-black text-xs sm:text-sm bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] shadow-lg shadow-black/15 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Configure Interview</span>
                <ArrowRight className="w-4 h-4 ml-0.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Top 4 KPI Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <MetricCard
            title="Overall Readiness"
            value={`${MOCK_OVERVIEW_METRICS.overallReadiness}%`}
            subtitle="Combined score across technical & non-verbal"
            icon={Brain}
            trend={MOCK_OVERVIEW_METRICS.readinessDelta}
          />
          <MetricCard
            title="Communication"
            value={`${MOCK_OVERVIEW_METRICS.communicationScore}%`}
            subtitle="Articulation clarity & answer structure"
            icon={MessageSquare}
            trend={MOCK_OVERVIEW_METRICS.communicationDelta}
          />
          <MetricCard
            title="Confidence"
            value={`${MOCK_OVERVIEW_METRICS.confidenceScore}%`}
            subtitle="Vocal pace, eye stability & posture"
            icon={Smile}
            trend={MOCK_OVERVIEW_METRICS.confidenceDelta}
          />
          <MetricCard
            title="Interviews Completed"
            value={MOCK_OVERVIEW_METRICS.interviewsCompleted}
            subtitle="Completed mock sessions to date"
            icon={CheckCircle}
            trend={MOCK_OVERVIEW_METRICS.completedDelta}
          />
        </div>

        {/* Preparation Overview & AI Recommendation Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Preparation Status Card (Span 2 cols) */}
          <div className="lg:col-span-2 p-6 sm:p-7 rounded-3xl bg-white border border-slate-200/90 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-sky-50 text-[#0879C9] flex items-center justify-center font-bold">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 tracking-tight">
                      Preparation Overview
                    </h3>
                    <p className="text-xs text-slate-500">Target role and extracted resume credentials</p>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-black">
                  Resume Active
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                    Target Engineering Role
                  </span>
                  <div className="text-sm font-extrabold text-slate-900">
                    {MOCK_USER_PROFILE.role}
                  </div>
                  <span className="text-xs text-slate-500">
                    Calibrated for Senior Technical Interviews
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                    Document Pipeline
                  </span>
                  <div className="text-sm font-extrabold text-[#0879C9]">
                    Native Text & OCR Verified
                  </div>
                  <span className="text-xs text-slate-500">
                    42 Technical skills extracted
                  </span>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-xs font-bold text-slate-700 block mb-2">Verified Skill Tags:</span>
                <div className="flex flex-wrap gap-1.5">
                  {["React 19", "Next.js App Router", "TypeScript", "Node.js", "PostgreSQL", "System Design", "Distributed Caching"].map((s) => (
                    <span
                      key={s}
                      className="px-2.5 py-1 rounded-lg bg-sky-50 text-[#0879C9] border border-sky-100 text-xs font-bold"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Want to update your resume or switch target role?
              </span>
              <Link
                href="/resume"
                className="text-xs font-extrabold text-[#0879C9] hover:underline flex items-center gap-1"
              >
                <span>Manage Resume</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* AI Focus Recommendation Panel (1 col) */}
          <div className="p-6 sm:p-7 rounded-3xl bg-[#092C4C] text-white shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white/10 text-[#C7FF4D] flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">AI Coach Insight</h3>
                  <p className="text-[10px] text-sky-200">Session telemetry evaluation</p>
                </div>
              </div>

              <p className="text-xs text-sky-100/90 leading-relaxed font-normal">
                Based on your last <span className="text-[#C7FF4D] font-bold">Frontend Developer</span> mock interview, your technical explanations were rigorous, but pacing sped up over 160 WPM during complex concurrency questions.
              </p>

              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-extrabold text-white">
                  <span>Target Improvement</span>
                  <span className="text-[#C7FF4D]">Pacing Cadence</span>
                </div>
                <p className="text-[11px] text-sky-200/80 leading-relaxed">
                  Aim for 130–145 words per minute. Pause briefly between STAR situation framing and technical resolution.
                </p>
              </div>
            </div>

            <Link
              href="/interview/setup"
              className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] text-xs font-black transition-colors"
            >
              <span>Practice With Pacing Coach</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Skill Progress & Recent Interviews Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <ProgressCard items={MOCK_SKILL_PROGRESS} />
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#0879C9]" />
                  Recent Interview Sessions
                </h2>
                <p className="text-xs text-slate-500 font-normal">Review transcripts and telemetry scores</p>
              </div>
              <Link
                href="/history"
                className="text-xs font-extrabold text-[#0879C9] hover:underline flex items-center gap-1 transition-colors"
              >
                <span>View Full History</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MOCK_RECENT_INTERVIEWS.slice(0, 2).map((interview) => (
                <RecentInterviewCard key={interview.id} interview={interview} />
              ))}
            </div>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
