import { NextResponse } from "next/server";
import { evaluateAnswerWithGemini } from "@/lib/gemini-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      questionId,
      questionText,
      candidateAnswer,
      category,
      questionType,
      expectedKeyPoints,
      role,
      seniority,
      difficulty,
      resumeContext,
      isSkipped,
      durationSeconds,
    } = body;

    if (!questionText) {
      return NextResponse.json(
        { error: "questionText is required." },
        { status: 400 }
      );
    }

    const evaluation = await evaluateAnswerWithGemini({
      questionId: questionId || "q1",
      questionText,
      candidateAnswer: typeof candidateAnswer === "string" ? candidateAnswer : "",
      category,
      questionType,
      expectedKeyPoints: Array.isArray(expectedKeyPoints) ? expectedKeyPoints : [],
      role,
      seniority,
      difficulty,
      resumeContext,
      isSkipped: Boolean(isSkipped || !candidateAnswer || !candidateAnswer.trim()),
      durationSeconds,
    });

    return NextResponse.json({
      success: true,
      evaluation,
      isAiGenerated: evaluation.isAiGenerated,
      source: evaluation.source,
    });
  } catch (error: unknown) {
    console.error("API /api/ai/evaluate-answer error:", error);
    const msg = error instanceof Error ? error.message : "Internal server error during answer evaluation.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
