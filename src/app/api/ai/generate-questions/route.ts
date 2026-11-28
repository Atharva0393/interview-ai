import { NextResponse } from "next/server";
import { generatePersonalizedQuestionsWithGemini } from "@/lib/gemini-service";
import { getSupabaseClient } from "@/lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    let serverUserId = "anonymous_candidate";

    // 1. Verify user identity server-side if Supabase auth token is present (never trusting client body for auth)
    const supabase = getSupabaseClient();
    if (supabase && authHeader?.startsWith("Bearer ")) {
      const token = authHeader.replace("Bearer ", "");
      try {
        const { data } = await supabase.auth.getUser(token);
        if (data.user?.id) {
          serverUserId = data.user.id;
        }
      } catch (err) {
        console.warn("Server auth verification note:", err);
      }
    }

    const body = await req.json();
    const {
      role,
      category,
      interviewType,
      difficulty,
      seniorityLevel,
      experienceLevel,
      duration,
      questionCount,
      candidateResumeText,
      candidateProfile,
      documentId,
      jobDescriptionText,
      knowledgePassages,
      focusAreas,
    } = body;

    // Validate role is provided
    if (!role || typeof role !== "string" || !role.trim()) {
      return NextResponse.json(
        { error: "Target job role is required." },
        { status: 400 }
      );
    }

    // Determine target question count from duration if not explicitly passed
    let calculatedCount = questionCount ? parseInt(String(questionCount), 10) : 5;
    if (!questionCount && duration) {
      if (String(duration).includes("10")) calculatedCount = 5;
      else if (String(duration).includes("20")) calculatedCount = 8;
      else if (String(duration).includes("30")) calculatedCount = 10;
    }
    calculatedCount = Math.min(Math.max(calculatedCount || 5, 3), 15);

    const questions = await generatePersonalizedQuestionsWithGemini({
      role: role.trim(),
      category: category || interviewType || "Mixed Interview",
      difficulty: difficulty || "Intermediate",
      seniorityLevel: seniorityLevel || experienceLevel || "Mid-Level",
      experienceLevel: experienceLevel || seniorityLevel || "Mid-Level",
      duration: duration || "20 Minutes",
      questionCount: calculatedCount,
      documentId: documentId || undefined,
      candidateResumeText: candidateResumeText || undefined,
      candidateProfile: candidateProfile || undefined,
      jobDescriptionText: jobDescriptionText || undefined,
      knowledgePassages: Array.isArray(knowledgePassages) ? knowledgePassages : undefined,
      focusAreas: Array.isArray(focusAreas) ? focusAreas : undefined,
    });

    const isAiGenerated = questions.length > 0 ? Boolean(questions[0].isAiGenerated) : false;
    const source = questions.length > 0 ? questions[0].source : "fallback";

    return NextResponse.json({
      success: true,
      questions,
      isAiGenerated,
      source,
      serverUserId,
      targetRole: role,
      questionCount: questions.length,
    });
  } catch (error: unknown) {
    console.error("API /api/ai/generate-questions error:", error);
    const errorMessage =
      error instanceof Error ? error.message : "Internal server error during question generation.";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
