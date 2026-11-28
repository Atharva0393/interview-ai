import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { ProcessedDocument, SessionResultReport } from "./types";

let supabaseInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (supabaseInstance) return supabaseInstance;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey || url.includes("your-project")) {
    return null;
  }

  try {
    supabaseInstance = createClient(url, anonKey);
    return supabaseInstance;
  } catch (err) {
    console.warn("Failed to initialize Supabase client:", err);
    return null;
  }
}

/**
 * Persists processed document to Supabase PostgreSQL table under the authenticated user account,
 * respecting Row Level Security (RLS).
 * When a resume is replaced, deactivates previous active resumes for this user.
 */
export async function persistDocumentToSupabase(
  doc: ProcessedDocument,
  userId?: string
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  const targetUserId = userId || (await supabase.auth.getUser()).data.user?.id;
  if (!targetUserId) return false;

  try {
    if (doc.role === "candidate_resume") {
      // Invalidate and deactivate prior resumes derived from previous uploads
      await supabase
        .from("documents")
        .update({ is_active: false })
        .eq("user_id", targetUserId)
        .eq("role", "candidate_resume");
    }

    const { error } = await supabase.from("documents").upsert({
      id: doc.id,
      user_id: targetUserId,
      name: doc.name,
      role: doc.role,
      mime_type: doc.mimeType,
      size: doc.size,
      extracted_text: doc.extractedText,
      word_count: doc.wordCount,
      extraction_method: doc.extractionMethod,
      is_active: doc.isActive ?? true,
      structured_data: doc.structuredData || {},
      created_at: new Date().toISOString(),
    });

    if (error) {
      console.warn("Supabase document persistence warning:", error.message);
      return false;
    }

    return true;
  } catch (err) {
    console.warn("Supabase document persistence exception:", err);
    return false;
  }
}

/**
 * Persists finalized interview report to Supabase PostgreSQL table under the authenticated user account,
 * respecting Row Level Security (RLS).
 */
export async function persistSessionReportToSupabase(
  report: SessionResultReport,
  userId?: string
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  const targetUserId = userId || report.userId || (await supabase.auth.getUser()).data.user?.id;
  if (!targetUserId) return false;

  try {
    const { error } = await supabase.from("interview_reports").upsert({
      id: report.sessionId,
      user_id: targetUserId,
      role: report.role,
      target_seniority: report.targetSeniority,
      difficulty: report.difficulty,
      overall_score: report.overallScore,
      technical_score: report.technicalScore,
      communication_score: report.communicationScore,
      problem_solving_score: report.problemSolvingScore,
      technical_performance_on_answered: report.technicalPerformanceOnAnswered,
      completion_percentage: report.completionPercentage,
      overall_readiness_score: report.overallReadinessScore,
      questions_answered_count: report.questionsAnsweredCount,
      questions_skipped_count: report.questionsSkippedCount,
      total_questions_count: report.totalQuestionsCount,
      duration_seconds: report.durationSeconds,
      report_data: report,
      created_at: report.date || new Date().toISOString(),
    });

    if (error) {
      console.warn("Supabase session report persistence warning:", error.message);
      return false;
    }

    return true;
  } catch (err) {
    console.warn("Supabase session report persistence exception:", err);
    return false;
  }
}

/**
 * Loads an interview report by sessionId from Supabase, scoped by RLS.
 */
export async function loadSessionReportFromSupabase(
  sessionId: string
): Promise<SessionResultReport | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from("interview_reports")
      .select("report_data")
      .eq("id", sessionId)
      .single();

    if (error || !data) {
      return null;
    }

    return data.report_data as SessionResultReport;
  } catch (err) {
    console.warn("Supabase load session report exception:", err);
    return null;
  }
}

/**
 * Returns the currently authenticated Supabase user, or null if unauthenticated / unconfigured.
 */
export async function getAuthenticatedUser() {
  const supabase = getSupabaseClient();
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.auth.getUser();
    if (error) return null;
    return data.user ?? null;
  } catch {
    return null;
  }
}

/**
 * Signs out the current Supabase user session.
 */
export async function signOutSupabase(): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn("Supabase signOut warning:", err);
  }
}

/**
 * Upserts user profile metadata into public.profiles under RLS.
 */
export async function upsertProfileToSupabase(params: {
  id: string;
  email?: string;
  fullName?: string;
  targetRole?: string;
  experienceLevel?: string;
}): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return false;

  try {
    const { error } = await supabase.from("profiles").upsert({
      id: params.id,
      email: params.email,
      full_name: params.fullName,
      target_role: params.targetRole,
      experience_level: params.experienceLevel,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      console.warn("Supabase profile upsert warning:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Supabase profile upsert exception:", err);
    return false;
  }
}

/**
 * Loads all interview reports for the authenticated user from Supabase (newest first), scoped by RLS.
 */
export async function loadUserReportsFromSupabase(): Promise<SessionResultReport[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  try {
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user?.id) return [];

    const { data, error } = await supabase
      .from("interview_reports")
      .select("report_data")
      .eq("user_id", authData.user.id)
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data
      .map((row) => row.report_data as SessionResultReport)
      .filter(Boolean);
  } catch (err) {
    console.warn("Supabase load user reports exception:", err);
    return [];
  }
}

/**
 * Loads all documents for the authenticated user from Supabase (newest first), scoped by RLS.
 */
export async function loadUserDocumentsFromSupabase(): Promise<ProcessedDocument[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  try {
    const { data: authData } = await supabase.auth.getUser();
    if (!authData.user?.id) return [];

    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .eq("user_id", authData.user.id)
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map((row) => ({
      id: row.id,
      name: row.name,
      role: row.role,
      mimeType: row.mime_type || "application/pdf",
      size: row.size || 0,
      uploadedAt: row.created_at,
      extractedText: row.extracted_text || "",
      wordCount: row.word_count || 0,
      extractionMethod: row.extraction_method || "native",
      isActive: row.is_active ?? true,
      structuredData: row.structured_data || {},
      status: "indexed",
      chunks: [],
    }));
  } catch (err) {
    console.warn("Supabase load user documents exception:", err);
    return [];
  }
}



