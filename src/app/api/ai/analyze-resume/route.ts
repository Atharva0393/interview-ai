import { NextResponse } from "next/server";
import { analyzeResumeWithGemini } from "@/lib/gemini-service";
import { countWords } from "@/lib/document-processing";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { resumeText, jobDescriptionText, fileName, documentId } = body;

    if (!resumeText || typeof resumeText !== "string") {
      return NextResponse.json(
        { success: false, error: "resumeText string is required.", errorCode: "MISSING_TEXT" },
        { status: 400 }
      );
    }

    const words = countWords(resumeText);
    if (words < 15) {
      return NextResponse.json(
        {
          success: false,
          error: `The uploaded resume contains insufficient or unreadable text (${words} words). AI profile analysis cannot be generated from an empty document.`,
          errorCode: "INSUFFICIENT_TEXT",
        },
        { status: 400 }
      );
    }

    const analysis = await analyzeResumeWithGemini(
      resumeText,
      jobDescriptionText,
      fileName || "Resume.pdf",
      documentId
    );

    return NextResponse.json({
      success: true,
      analysis,
      isAiGenerated: analysis.isAiGenerated,
      source: analysis.source,
    });
  } catch (error: any) {
    console.error("API /api/ai/analyze-resume error:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Internal server error during resume analysis.", errorCode: "SERVER_ERROR" },
      { status: 500 }
    );
  }
}
