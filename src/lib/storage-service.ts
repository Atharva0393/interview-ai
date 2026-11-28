import {
  ProcessedDocument,
  InterviewSessionConfig,
  SessionResultReport,
  CandidateProfileAnalysis,
  DocumentPassage,
} from "./types";
import { globalKnowledgeBase } from "./knowledge-base";
import { persistDocumentToSupabase } from "./supabase";

const DOCS_STORAGE_KEY = "interview_ai_documents_v1";
const PASSAGES_STORAGE_KEY = "interview_ai_passages_v1";
const CONFIG_STORAGE_KEY = "interview_ai_session_config_v1";
const PROFILE_ANALYSIS_KEY = "interview_ai_profile_analysis_v1";
const LAST_RESULT_KEY = "interview_ai_last_result_v1";
const HISTORY_STORAGE_KEY = "interview_ai_history_v1";

function hasLocalStorage(): boolean {
  return typeof window !== "undefined" || (typeof globalThis !== "undefined" && Boolean(globalThis.localStorage));
}

export function loadSavedDocuments(): ProcessedDocument[] {
  if (!hasLocalStorage()) return [];
  try {
    const raw = localStorage.getItem(DOCS_STORAGE_KEY);
    const parsed: ProcessedDocument[] = raw ? JSON.parse(raw) : [];
    parsed.forEach((doc) => globalKnowledgeBase.addDocument(doc));
    return parsed;
  } catch (e) {
    console.error("Failed to load documents from localStorage", e);
    return [];
  }
}

export function getActiveCandidateResume(): ProcessedDocument | null {
  const docs = loadSavedDocuments();
  return docs.find((d) => d.role === "candidate_resume" && d.isActive !== false) || null;
}

export function saveDocumentToStorage(
  doc: ProcessedDocument,
  passages?: DocumentPassage[]
): ProcessedDocument[] {
  if (!hasLocalStorage()) return [];
  try {
    const existing = loadSavedDocuments();
    let updated: ProcessedDocument[] = [];

    if (doc.role === "candidate_resume") {
      // Invalidate previous candidate resume to prevent stale text reuse
      const previousResume = existing.find((d) => d.role === "candidate_resume" && d.isActive !== false);
      if (previousResume && previousResume.id !== doc.id) {
        clearProfileAnalysis();
        globalKnowledgeBase.removeDocument(previousResume.id);
      }

      // Mark any other candidate_resume as inactive and save the new active resume
      const deactivatedResumes = existing
        .filter((d) => d.role === "candidate_resume" && d.id !== doc.id)
        .map((r) => ({ ...r, isActive: false }));
      const otherDocs = existing.filter((d) => d.role !== "candidate_resume");
      doc.isActive = true;
      updated = [doc, ...deactivatedResumes, ...otherDocs];
    } else {
      updated = [doc, ...existing.filter((d) => d.id !== doc.id)];
    }

    localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(updated));
    globalKnowledgeBase.addDocument(doc, passages);

    // Save passages if provided
    if (passages && passages.length > 0) {
      savePassagesToStorage(doc.id, passages);
    }

    // Persist to Supabase if configured (asynchronous fire-and-forget)
    persistDocumentToSupabase(doc, doc.userId).catch(() => {});

    return updated;
  } catch (e) {
    console.error("Failed to save document to localStorage", e);
    return [];
  }
}

export function savePassagesToStorage(docId: string, newPassages: DocumentPassage[]): void {
  if (!hasLocalStorage()) return;
  try {
    const raw = localStorage.getItem(PASSAGES_STORAGE_KEY);
    const existing: DocumentPassage[] = raw ? JSON.parse(raw) : [];
    const filtered = existing.filter((p) => p.docId !== docId);
    filtered.push(...newPassages);
    localStorage.setItem(PASSAGES_STORAGE_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error("Failed to save passages to storage", e);
  }
}

export function loadPassagesFromStorage(docId?: string): DocumentPassage[] {
  if (!hasLocalStorage()) return [];
  try {
    const raw = localStorage.getItem(PASSAGES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: DocumentPassage[] = JSON.parse(raw);
    return docId ? parsed.filter((p) => p.docId === docId) : parsed;
  } catch (e) {
    return [];
  }
}

export function removeDocumentFromStorage(docId: string): ProcessedDocument[] {
  if (!hasLocalStorage()) return [];
  try {
    const existing = loadSavedDocuments();
    const removedDoc = existing.find((d) => d.id === docId);

    // If removed doc was the candidate resume, invalidate derived profile analysis
    if (removedDoc?.role === "candidate_resume") {
      clearProfileAnalysis();
    }

    const updated = existing.filter((d) => d.id !== docId);
    localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(updated));
    globalKnowledgeBase.removeDocument(docId);

    // Clean up passages for removed document
    const rawPassages = localStorage.getItem(PASSAGES_STORAGE_KEY);
    if (rawPassages) {
      const parsed: DocumentPassage[] = JSON.parse(rawPassages);
      const cleaned = parsed.filter((p) => p.docId !== docId);
      localStorage.setItem(PASSAGES_STORAGE_KEY, JSON.stringify(cleaned));
    }

    return updated;
  } catch (e) {
    console.error("Failed to remove document from localStorage", e);
    return [];
  }
}

export function saveProfileAnalysis(analysis: CandidateProfileAnalysis): void {
  if (!hasLocalStorage()) return;
  try {
    localStorage.setItem(PROFILE_ANALYSIS_KEY, JSON.stringify(analysis));
  } catch (e) {
    console.error("Failed to save profile analysis", e);
  }
}

export function loadSavedProfileAnalysis(): CandidateProfileAnalysis | null {
  if (!hasLocalStorage()) return null;
  try {
    const raw = localStorage.getItem(PROFILE_ANALYSIS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function clearProfileAnalysis(): void {
  if (!hasLocalStorage()) return;
  try {
    localStorage.removeItem(PROFILE_ANALYSIS_KEY);
  } catch (e) {
    console.error("Failed to clear profile analysis", e);
  }
}

export function saveSessionConfig(config: InterviewSessionConfig): void {
  if (!hasLocalStorage()) return;
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch (e) {
    console.error("Failed to save session config", e);
  }
}

export function loadSavedSessionConfig(): InterviewSessionConfig | null {
  if (!hasLocalStorage()) return null;
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function clearSessionConfig(): void {
  if (!hasLocalStorage()) return;
  try {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
  } catch (e) {
    console.error("Failed to clear session config", e);
  }
}

export function saveSessionResult(result: SessionResultReport): void {
  if (!hasLocalStorage()) return;
  try {
    const versioned: SessionResultReport = {
      ...result,
      schemaVersion: result.schemaVersion || 2,
    };
    localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(versioned));

    // Also append to session history array
    appendSessionToHistory(versioned);
  } catch (e) {
    console.error("Failed to save session result", e);
  }
}

export function loadSavedSessionResult(): SessionResultReport | null {
  if (!hasLocalStorage()) return null;
  try {
    const raw = localStorage.getItem(LAST_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed.schemaVersion) {
      parsed.schemaVersion = 1;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

export function appendSessionToHistory(report: SessionResultReport): void {
  if (!hasLocalStorage()) return;
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    const history: SessionResultReport[] = raw ? JSON.parse(raw) : [];
    // Prepend newest session
    const updated = [report, ...history.filter((h) => h.sessionId !== report.sessionId)];
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated.slice(0, 50)));
  } catch (e) {
    console.error("Failed to append session to history", e);
  }
}

export function loadSessionHistory(): SessionResultReport[] {
  if (!hasLocalStorage()) return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}
