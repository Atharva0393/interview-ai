export type DocumentRole =
  | "candidate_resume"
  | "job_description"
  | "interviewer_background"
  | "technical_docs"
  | "company_guidelines"
  | "knowledge_base";

export type DocumentStatus =
  | "uploading"
  | "processing"
  | "extracting_text"
  | "performing_ocr"
  | "ocr_completed"
  | "indexed"
  | "requires_ocr"
  | "ocr_failed"
  | "insufficient_content"
  | "error";

export interface StructuredResumeData {
  candidateName: string | null;
  contactInfo: {
    email: string | null;
    phone: string | null;
    linkedin: string | null;
    github: string | null;
    location: string | null;
  };
  education: Array<{ degree: string; institution?: string; year?: string }>;
  workExperience: Array<{ company: string; role: string; duration?: string; description?: string }>;
  technicalSkills: string[];
  programmingLanguages: string[];
  frameworks: string[];
  toolsAndTechnologies: string[];
  projects: Array<{ title: string; tech: string[]; description: string }>;
  certifications: string[];
  achievements: string[];
  internships: Array<{ company: string; role: string; duration?: string }>;
  yearsOfExperience: number | null;
  summary: string | null;
}

export interface ProcessedDocument {
  id: string;
  name: string;
  role: DocumentRole;
  mimeType: string;
  size: number;
  extractedText: string;
  wordCount: number;
  status: DocumentStatus;
  pageCount?: number;
  extractionMethod?: "pdf-text" | "ocr" | "docx" | "txt" | "markdown";
  errorMessage?: string;
  uploadedAt: string;
  interviewId?: string;
  userId?: string;
  isActive?: boolean;
  structuredData?: StructuredResumeData;
  isExplicit?: boolean; // True if from user resume/doc, false if inferred by AI
}

export interface DocumentPassage {
  id: string;
  docId: string;
  docName: string;
  docRole: DocumentRole;
  content: string;
  passageIndex: number;
}

export interface CandidateProfileAnalysis {
  documentId?: string;
  fileName: string;
  uploadDate: string;
  score: number;
  targetRole: string;
  secondaryRoles?: string[];
  roleConfidence?: "high" | "medium" | "low";
  detectedSkills: string[];
  missingSkills: string[];
  strengths: string[];
  recommendations: string[];
  workExperienceYears: number;
  education?: string[];
  projects?: Array<{ title: string; tech: string[]; description: string }>;
  potentialFollowUpAreas?: string[];
  inferredDetails?: string[];
  structuredData?: StructuredResumeData;
  isAiGenerated?: boolean;
  source?: "gemini" | "fallback";
}

export interface DocumentParseResponse {
  success: boolean;
  documentId?: string;
  extractedText?: string;
  wordCount?: number;
  pageCount?: number;
  extractionMethod?: "pdf-text" | "ocr" | "docx" | "txt" | "markdown";
  requiresOcr?: boolean;
  processingStatus:
    | "success"
    | "ocr_completed"
    | "ocr_required"
    | "ocr_failed"
    | "unsupported"
    | "empty"
    | "error"
    | "limit_exceeded";
  errorCode?: string;
  errorMessage?: string;
  document?: ProcessedDocument;
  passages?: DocumentPassage[];
  structuredData?: StructuredResumeData;
}

export interface AIQuestion {
  id: string;
  number: number;
  question: string;
  targetRole?: string;
  category: "Technical" | "Behavioral" | "System Design" | "Domain Specific";
  difficulty: "Easy" | "Medium" | "Hard" | "Beginner" | "Intermediate" | "Advanced";
  competency: string;
  focusArea?: string;
  relevanceReason: string;
  evidence: string;
  resumeReference?: string;
  expectedKeyPoints: string[];
  evaluationCriteria?: string[];
  suggestedFollowUps: string[];
  questionType?:
    | "conceptual"
    | "practical"
    | "resume_project"
    | "scenario"
    | "problem_solving"
    | "behavioral";
  seniorityLevel?: string;
  isApproved?: boolean;
  isCustom?: boolean;
  isAiGenerated?: boolean;
  source?: "gemini" | "fallback";
}

export interface AIAnswerEvaluation {
  questionId: string;
  questionText: string;
  candidateAnswer: string;
  category?: "Technical" | "Behavioral" | "System Design" | "Domain Specific" | string;
  questionType?: string;
  isSkipped?: boolean;
  score: number; // 0 - 100
  overallScore?: number;
  communicationScore: number;
  technicalScore: number;
  problemSolvingScore?: number;
  conceptualScore?: number;
  relevanceScore?: number;
  depthScore?: number;
  confidenceScore: number;
  keyPointsCovered: string[];
  keyPointsMissed: string[];
  missingConcepts?: string[];
  incorrectStatements?: string[];
  transcriptEvidence?: string;
  rubricBreakdown?: {
    technicalCorrectness: number; // /40
    depthOfUnderstanding: number; // /25
    practicalApplication: number; // /20
    clarityAndRelevance: number; // /15
  };
  starEvaluation: {
    situation: boolean;
    task: boolean;
    action: boolean;
    result: boolean;
    applicable?: boolean;
  };
  feedback: string;
  improvementTip: string;
  strongerAnswerExample?: string;
  recommendedTopics?: string[];
  strengths?: string[];
  improvements?: string[];
  roleCalibrationNotes?: string;
  submittedAt?: string;
  durationSeconds?: number;
  isAiGenerated?: boolean;
  source?: "gemini" | "fallback";
}

export interface InterviewSessionConfig {
  id?: string;
  role: string;
  type?: string;
  category?: string;
  difficulty: string;
  duration?: string;
  durationMinutes?: number;
  focusAreas: string[];
  knowledgeBaseDocIds?: string[];
  candidateResumeId?: string;
  jobDescriptionId?: string;
  createdAt?: string;
  createdDate?: string;
  questions: AIQuestion[];
  cameraAnalysis?: boolean;
  voiceAnalysis?: boolean;
}

export interface SpeechMetrics {
  totalDurationSec: number;
  speakingDurationSec: number;
  pauseDurationSec: number;
  pauseCount: number;
  wordCount: number;
  speakingRateWpm: number | null;
  fillerWordCount: number;
  fillerWords: Record<string, number>;
  averageVolumeRms: number | null;
  volumeConsistencyPct: number | null;
  audioQuality: "optimal" | "low_input" | "noisy" | "unavailable";
  isReliable: boolean;
  availabilityNotes?: string;
}

export interface GazeMetrics {
  totalObservedSec: number;
  validTrackingSec: number;
  screenDirectedSec: number;
  offScreenSec: number;
  screenDirectedPct: number | null;
  faceDetectedPct: number;
  headPose: {
    yawDegrees: number;
    pitchDegrees: number;
    rollDegrees: number;
  };
  trackingQuality: "optimal" | "partial" | "low_light" | "no_face" | "unavailable";
  statusLabel: "Face detected" | "Head oriented toward screen" | "Estimated screen-directed gaze" | "Tracking unavailable";
  isReliable: boolean;
  availabilityNotes?: string;
}

export interface QuestionSessionAnalytics {
  questionId: string;
  questionNumber: number;
  questionText: string;
  transcript: string;
  speechMetrics?: SpeechMetrics;
  gazeMetrics?: GazeMetrics;
  evaluation?: AIAnswerEvaluation;
}

export interface SessionResultReport {
  schemaVersion?: number; // 1 = Phase 1, 2 = Phase 2, 3 = Phase 3/4
  sessionId?: string;
  userId?: string;
  role?: string;
  targetSeniority?: string;
  difficulty?: string;
  date?: string;
  durationSeconds?: number;
  questionsAnsweredCount?: number;
  questionsSkippedCount?: number;
  totalQuestionsCount?: number;
  technicalPerformanceOnAnswered?: number; // Score achieved on questions actually answered
  completionPercentage?: number; // Percentage of questions attempted (0-100)
  overallReadinessScore?: number; // Overall readiness score combining performance and completion
  calculationFormula?: string; // Explicit formula display e.g. "(85% x 0.80) + (80% x 0.20) = 84%"
  categoryRatings?: {
    technicalKnowledge: number | null;
    problemSolving: number | null;
    communication: number | null;
    practicalExperience: number | null;
    interviewCompletion: number;
    overallReadiness: number;
  };
  overallScore: number;
  communicationScore?: number;
  technicalScore?: number;
  problemSolvingScore?: number;
  conceptualScore?: number;
  confidenceScore?: number;
  speechDeliveryScore?: number; // Separate delivery score from technical score
  breakdown?: {
    technical: number;
    communication: number;
    problemSolving: number;
    behavioral: number;
    conceptual?: number;
  };
  categoryScores?: Record<string, number>;
  strengths?: string[];
  areasForImprovement?: string[];
  evaluations?: AIAnswerEvaluation[];
  questionEvaluations?: AIAnswerEvaluation[];
  questionAnalytics?: QuestionSessionAnalytics[];
  learningPlan?: Array<{
    topic: string;
    priority: "High" | "Medium" | "Low";
    reason: string;
    recommendedActions?: string[];
  }>;
  resumeConsistencyNotes?: string[];
  speechSummary?: {
    averageWpm: number | null;
    totalFillerWords: number;
    totalPauseCount: number;
    fillerWordsFrequency: Record<string, number>;
    audioMeasurementQuality: string;
  };
  gazeSummary?: {
    overallScreenDirectedPct: number | null;
    validTrackingSeconds: number;
    totalInterviewSeconds: number;
    trackingQuality: string;
    observationsSummary: string;
  };
  summaryStrengths?: string[];
  summaryImprovements?: string[];
  recommendedTopics?: string[];
  evaluationStatus?: "completed" | "partial" | "fallback" | "failed";
  completedAt?: string;
}
