import { NextResponse } from "next/server";
import { generateOverallInterviewReport } from "@/lib/gemini-service";
import { AIQuestion, AIAnswerEvaluation, SpeechMetrics, GazeMetrics, QuestionSessionAnalytics } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      sessionId,
      userId,
      role,
      targetSeniority,
      difficulty,
      durationSeconds,
      questions,
      evaluations,
      questionAnalytics,
      speechMetrics,
      gazeMetrics,
      candidateResumeText,
      profileAnalysis,
    } = body;

    if (!role || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "role and a non-empty questions array are required." },
        { status: 400 }
      );
    }

    const report = generateOverallInterviewReport({
      sessionId: sessionId || `session_${Date.now()}`,
      userId,
      role,
      targetSeniority: targetSeniority || "Mid-Level",
      difficulty: difficulty || "Intermediate",
      durationSeconds: durationSeconds || 0,
      questions: questions as AIQuestion[],
      evaluations: (Array.isArray(evaluations) ? evaluations : []) as AIAnswerEvaluation[],
      questionAnalytics: (Array.isArray(questionAnalytics) ? questionAnalytics : []) as QuestionSessionAnalytics[],
      speechMetrics: (Array.isArray(speechMetrics) ? speechMetrics : []) as SpeechMetrics[],
      gazeMetrics: (Array.isArray(gazeMetrics) ? gazeMetrics : []) as GazeMetrics[],
      candidateResumeText,
      profileAnalysis,
    });

    return NextResponse.json({
      success: true,
      report,
    });
  } catch (error: unknown) {
    console.error("API /api/ai/generate-report error:", error);
    const msg = error instanceof Error ? error.message : "Internal server error during report generation.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
