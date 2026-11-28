"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { History, Filter } from "lucide-react";
import { HistoricalInterview } from "./history-mock-data";
import { InterviewHistoryCard } from "./interview-history-card";
import { EmptyState } from "@/components/ui/empty-state";
import { loadSessionHistory } from "@/lib/storage-service";
import { loadUserReportsFromSupabase } from "@/lib/supabase";
import { SessionResultReport } from "@/lib/types";

function mapReportToHistoricalInterview(
  report: SessionResultReport,
  index: number,
  total: number
): HistoricalInterview {
  const score = report.overallScore ?? 0;
  const status: HistoricalInterview["status"] =
    score >= 85
      ? "Best Performance"
      : score >= 75
      ? "Strong Performance"
      : score >= 60
      ? "Good Progress"
      : "Baseline Session";

  const mins = Math.max(1, Math.round((report.durationSeconds || 0) / 60));
  const diffRaw = (report.difficulty || "Intermediate").toLowerCase();
  const difficulty: HistoricalInterview["difficulty"] = diffRaw.includes("adv") || diffRaw.includes("senior")
    ? "Advanced"
    : diffRaw.includes("beg") || diffRaw.includes("junior")
    ? "Beginner"
    : "Intermediate";

  const categories = new Set((report.evaluations || []).map((e) => e.category));
  const type: HistoricalInterview["type"] =
    categories.has("Behavioral") && categories.has("Technical")
      ? "Mixed"
      : categories.has("Behavioral")
      ? "Behavioral"
      : "Technical";

  const dateStr = report.date
    ? new Date(report.date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recent";

  return {
    id: report.sessionId || `session_${index}`,
    sessionNumber: total - index,
    date: dateStr,
    role: report.role || "Software Engineer",
    type,
    difficulty,
    duration: `${mins} min`,
    questionsCount: report.totalQuestionsCount || report.evaluations?.length || 0,
    overallScore: score,
    technicalKnowledge: report.technicalScore ?? 0,
    communication: report.communicationScore ?? 0,
    confidence: report.confidenceScore ?? report.communicationScore ?? 0,
    speechFluency: report.communicationScore ?? 0,
    engagement: report.gazeSummary?.overallScreenDirectedPct ?? report.communicationScore ?? 0,
    problemSolving: report.problemSolvingScore ?? 0,
    status,
    topStrength: report.strengths?.[0] || "Completed interview session",
    primaryImprovement: report.areasForImprovement?.[0] || "Continue practicing structured technical answers",
    tags: [report.role, report.targetSeniority || difficulty].filter(Boolean) as string[],
  };
}

export function InterviewHistoryList() {
  const router = useRouter();
  const [roleFilter, setRoleFilter] = useState<string>("All");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [sortOrder, setSortOrder] = useState<string>("newest");
  const [reports, setReports] = useState<SessionResultReport[]>(() =>
    typeof window !== "undefined" ? loadSessionHistory() : []
  );

  useEffect(() => {
    let active = true;
    loadUserReportsFromSupabase().then((remoteReports) => {
      if (!active || remoteReports.length === 0) return;
      setReports((localReports) => {
        const merged = new Map<string, SessionResultReport>();
        [...remoteReports, ...localReports].forEach((r) => {
          if (r?.sessionId && !merged.has(r.sessionId)) {
            merged.set(r.sessionId, r);
          }
        });
        return Array.from(merged.values()).sort(
          (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
        );
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const sessions = useMemo(
    () => reports.map((r, idx) => mapReportToHistoricalInterview(r, idx, reports.length)),
    [reports]
  );

  const availableRoles = useMemo(
    () => Array.from(new Set(sessions.map((s) => s.role))),
    [sessions]
  );

  // Filtering Logic
  const filteredSessions = sessions.filter((session) => {
    if (roleFilter !== "All" && session.role !== roleFilter) return false;
    if (typeFilter !== "All" && session.type !== typeFilter) return false;
    return true;
  });

  // Sorting Logic
  const sortedSessions = [...filteredSessions].sort((a, b) => {
    if (sortOrder === "newest") return b.sessionNumber - a.sessionNumber;
    if (sortOrder === "oldest") return a.sessionNumber - b.sessionNumber;
    if (sortOrder === "highest") return b.overallScore - a.overallScore;
    if (sortOrder === "lowest") return a.overallScore - b.overallScore;
    return 0;
  });

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/80 shadow-2xs space-y-6">
      {/* List Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-slate-900" />
            Past Interview Logs ({sortedSessions.length})
          </h3>
          <p className="text-xs text-slate-500 font-normal">
            Filter and inspect transcripts & feedback from your completed sessions
          </p>
        </div>

        {/* Filter Controls Row */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Role Filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter interview sessions by role"
              className="bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer shadow-2xs font-bold"
            >
              <option value="All">All Roles</option>
              {availableRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filter interview sessions by question type"
            className="bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer shadow-2xs font-bold"
          >
            <option value="All">All Types</option>
            <option value="Mixed">Mixed</option>
            <option value="Technical">Technical</option>
            <option value="Behavioral">Behavioral</option>
          </select>

          {/* Sort Order */}
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            aria-label="Sort interview history list"
            className="bg-white border border-stone-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer shadow-2xs font-bold"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Score</option>
            <option value="lowest">Lowest Score</option>
          </select>
        </div>
      </div>

      {/* Sessions List */}
      <div className="space-y-4">
        {sortedSessions.length > 0 ? (
          sortedSessions.map((session) => (
            <InterviewHistoryCard key={session.id} session={session} />
          ))
        ) : sessions.length === 0 ? (
          <EmptyState
            icon={History}
            title="No Completed Interviews Yet"
            description="Complete a mock interview session to see your performance reports and history here."
            actionLabel="Start an Interview"
            onAction={() => router.push("/interview/setup")}
          />
        ) : (
          <EmptyState
            icon={History}
            title="No Matching Sessions Found"
            description="Try adjusting your filter options to view historical mock interview logs."
            actionLabel="Reset Filters"
            onAction={() => {
              setRoleFilter("All");
              setTypeFilter("All");
            }}
          />
        )}
      </div>
    </div>
  );
}
