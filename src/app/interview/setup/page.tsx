"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseClient } from "@/lib/supabase";
import {
  Sparkles,
  CheckCircle2,
  Code,
  Users,
  Layers,
  Clock,
  Sliders,
  Camera,
  Mic,
  ArrowRight,
  Edit3,
  HelpCircle,
  Cpu,
  Check,
  Zap,
  Play,
  FileText,
  RefreshCw,
  Upload,
  AlertCircle,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useToast } from "@/components/ui/toast";
import { QuestionReviewMatrix } from "@/components/interview/question-review-matrix";
import { DocumentUploader } from "@/components/documents/document-uploader";
import { AIQuestion, ProcessedDocument, CandidateProfileAnalysis } from "@/lib/types";
import {
  loadSavedDocuments,
  saveSessionConfig,
  loadSavedProfileAnalysis,
  saveProfileAnalysis,
} from "@/lib/storage-service";
import { globalKnowledgeBase } from "@/lib/knowledge-base";
import { getRoleFocusAreas, getRoleFallbackQuestions } from "@/lib/role-blueprints";

export default function InterviewSetupPage() {
  const router = useRouter();
  const { addToast } = useToast();

  // Loaded documents & AI state
  const [documents, setDocuments] = useState<ProcessedDocument[]>([]);
  const [questions, setQuestions] = useState<AIQuestion[]>([]);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<{
    isAiGenerated: boolean;
    source: "gemini" | "fallback";
  }>({ isAiGenerated: false, source: "fallback" });

  // Candidate Profile Analysis from uploaded resume
  const [profileAnalysis, setProfileAnalysis] = useState<CandidateProfileAnalysis | null>(null);
  const [detectedRole, setDetectedRole] = useState<string | null>(null);
  const [isAnalyzingResume, setIsAnalyzingResume] = useState(false);
  const [showResumeUploader, setShowResumeUploader] = useState(false);
  const roleSectionRef = useRef<HTMLDivElement>(null);

  const normalizeDetectedRole = (rawRole?: string): string | null => {
    if (!rawRole) return null;
    const lower = rawRole.toLowerCase();
    if (lower.includes("full stack") || lower.includes("fullstack")) return "Full Stack Developer";
    if (lower.includes("frontend") || lower.includes("front-end") || lower.includes("ui")) return "Frontend Developer";
    if (lower.includes("backend") || lower.includes("back-end") || lower.includes("api")) return "Backend Developer";
    if (lower.includes("devops") || lower.includes("sre") || lower.includes("cloud") || lower.includes("infrastructure")) return "DevOps Engineer";
    if (lower.includes("data analyst") || lower.includes("business intelligence")) return "Data Analyst";
    if (lower.includes("machine learning") || lower.includes("ml ") || lower.includes("ai engineer") || lower.includes("data scientist")) return "Machine Learning Engineer";
    if (lower.includes("architect") || lower.includes("system design")) return "System Design";
    if (lower.includes("software")) return "Software Engineer";
    return null;
  };

  // Configuration States
  const [selectedRole, setSelectedRole] = useState("Frontend Developer");
  const [selectedType, setSelectedType] = useState("Mixed Interview");
  const [selectedDifficulty, setSelectedDifficulty] = useState("Intermediate");
  const [selectedSeniority, setSelectedSeniority] = useState("Mid-Level");
  const [selectedDuration, setSelectedDuration] = useState("20 Minutes");

  // Multi-select Focus Areas
  const [focusAreas, setFocusAreas] = useState<string[]>(() =>
    getRoleFocusAreas("Frontend Developer").slice(0, 4)
  );

  // Toggle Controls
  const [cameraAnalysis, setCameraAnalysis] = useState(true);
  const [voiceAnalysis, setVoiceAnalysis] = useState(true);

  // Preparation Modal Overlay States
  const [isPreparing, setIsPreparing] = useState(false);
  const [prepStep, setPrepStep] = useState(0);

  // Active request ref to prevent async race conditions
  const activeRequestToken = useRef(0);

  const prepSteps = [
    "Analyzing profile & knowledge base documents...",
    "Retrieving RAG passage evidence...",
    "Finalizing personalized interview plan...",
    "Setting up interview environment...",
  ];

  const generateQuestions = async (
    docs: ProcessedDocument[],
    role: string,
    difficulty: string,
    type: string,
    seniority: string,
    duration: string,
    currentFocusAreas: string[]
  ) => {
    const currentToken = ++activeRequestToken.current;
    setIsGeneratingQuestions(true);
    try {
      const resumeDoc = docs.find((d) => d.role === "candidate_resume" && d.isActive !== false);
      const jdDoc = docs.find((d) => d.role === "job_description");

      // Retrieve top RAG passages for role & focus areas
      const passages = globalKnowledgeBase.retrieveKnowledgeContext(
        `${role} ${currentFocusAreas.join(" ")}`,
        docs.map((d) => d.id),
        4
      );

      let calculatedCount = 5;
      if (duration.includes("10")) calculatedCount = 5;
      else if (duration.includes("20")) calculatedCount = 8;
      else if (duration.includes("30")) calculatedCount = 10;

      const headers: Record<string, string> = { "Content-Type": "application/json" };
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        if (token) {
          headers["Authorization"] = `Bearer ${token}`;
        }
      }

      const res = await fetch("/api/ai/generate-questions", {
        method: "POST",
        headers,
        body: JSON.stringify({
          role,
          category: type,
          interviewType: type,
          difficulty,
          seniorityLevel: seniority,
          experienceLevel: seniority,
          duration,
          questionCount: calculatedCount,
          documentId: resumeDoc?.id,
          candidateResumeText: resumeDoc?.extractedText || "",
          candidateProfile: profileAnalysis || undefined,
          jobDescriptionText: jdDoc?.extractedText || "",
          knowledgePassages: passages.map((p) => `[${p.docName}]: ${p.content}`),
          focusAreas: currentFocusAreas,
        }),
      });

      if (currentToken !== activeRequestToken.current) return;

      const data = await res.json();
      if (data.success && Array.isArray(data.questions) && data.questions.length > 0) {
        setQuestions(data.questions);
        setGenerationStatus({
          isAiGenerated: Boolean(data.isAiGenerated),
          source: data.source || (data.isAiGenerated ? "gemini" : "fallback"),
        });
      } else {
        throw new Error(data.error || "No questions returned");
      }
    } catch (err) {
      if (currentToken !== activeRequestToken.current) return;
      console.warn("Using role-specific fallback questions:", err);
      const resumeDoc = docs.find((d) => d.role === "candidate_resume" && d.isActive !== false);
      const fallback = getRoleFallbackQuestions(role, difficulty, currentFocusAreas, resumeDoc?.extractedText);
      setQuestions(fallback);
      setGenerationStatus({ isAiGenerated: false, source: "fallback" });
    } finally {
      if (currentToken === activeRequestToken.current) {
        setIsGeneratingQuestions(false);
      }
    }
  };

  useEffect(() => {
    const loadedDocs = loadSavedDocuments();
    setDocuments(loadedDocs);

    let initialRole = selectedRole;
    let initialSeniority = "Mid-Level";
    const savedProfile = loadSavedProfileAnalysis();
    if (savedProfile) {
      setProfileAnalysis(savedProfile);
      const yoe = savedProfile.workExperienceYears;
      if (yoe >= 8) initialSeniority = "Lead / Staff";
      else if (yoe >= 5) initialSeniority = "Senior";
      else if (yoe >= 3) initialSeniority = "Mid-Level";
      else if (yoe >= 0) initialSeniority = "Junior";
      setSelectedSeniority(initialSeniority);

      if (savedProfile.roleConfidence !== "low") {
        const mapped = normalizeDetectedRole(savedProfile.targetRole);
        if (mapped) {
          initialRole = mapped;
          setDetectedRole(mapped);
          setSelectedRole(mapped);
        }
      }
    }

    const initialFocus = getRoleFocusAreas(initialRole).slice(0, 4);
    setFocusAreas(initialFocus);
    const timer = setTimeout(() => {
      generateQuestions(
        loadedDocs,
        initialRole,
        selectedDifficulty,
        selectedType,
        initialSeniority,
        selectedDuration,
        initialFocus
      );
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleResumeUploadedOnSetup = async (doc: ProcessedDocument) => {
    const updatedDocs = loadSavedDocuments();
    setDocuments(updatedDocs);
    if (doc.role !== "candidate_resume" || doc.wordCount < 15) return;

    setIsAnalyzingResume(true);
    setShowResumeUploader(false);
    try {
      const res = await fetch("/api/ai/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: doc.extractedText,
          fileName: doc.name,
          documentId: doc.id,
        }),
      });
      const data = await res.json();
      if (data.success && data.analysis) {
        const nextProfile: CandidateProfileAnalysis = data.analysis;
        setProfileAnalysis(nextProfile);
        saveProfileAnalysis(nextProfile);

        let nextSeniority = selectedSeniority;
        const yoe = nextProfile.workExperienceYears;
        if (yoe >= 8) nextSeniority = "Lead / Staff";
        else if (yoe >= 5) nextSeniority = "Senior";
        else if (yoe >= 3) nextSeniority = "Mid-Level";
        else if (yoe >= 0) nextSeniority = "Junior";
        setSelectedSeniority(nextSeniority);

        const mapped =
          nextProfile.roleConfidence !== "low"
            ? normalizeDetectedRole(nextProfile.targetRole)
            : null;

        if (mapped) {
          setDetectedRole(mapped);
          setSelectedRole(mapped);
          const nextFocus = getRoleFocusAreas(mapped).slice(0, 4);
          setFocusAreas(nextFocus);
          addToast(`Detected Role: ${mapped} — generating personalized questions...`, "success");
          await generateQuestions(
            updatedDocs,
            mapped,
            selectedDifficulty,
            selectedType,
            nextSeniority,
            selectedDuration,
            nextFocus
          );
        } else {
          setDetectedRole(null);
          addToast("Resume analyzed! Please select your target role below.", "info");
          roleSectionRef.current?.scrollIntoView({ behavior: "smooth" });
        }
      }
    } catch (err) {
      console.error("Resume analysis on setup error:", err);
      addToast("Could not analyze resume automatically. You can still select a role below.", "error");
    } finally {
      setIsAnalyzingResume(false);
    }
  };

  const handleRoleChange = (role: string) => {
    if (role === selectedRole) return;
    setSelectedRole(role);
    const newFocus = getRoleFocusAreas(role).slice(0, 4);
    setFocusAreas(newFocus);
    generateQuestions(documents, role, selectedDifficulty, selectedType, selectedSeniority, selectedDuration, newFocus);
  };

  const handleSeniorityChange = (seniority: string) => {
    if (seniority === selectedSeniority) return;
    setSelectedSeniority(seniority);
    generateQuestions(documents, selectedRole, selectedDifficulty, selectedType, seniority, selectedDuration, focusAreas);
  };

  const handleTypeChange = (type: string) => {
    if (type === selectedType) return;
    setSelectedType(type);
    generateQuestions(documents, selectedRole, selectedDifficulty, type, selectedSeniority, selectedDuration, focusAreas);
  };

  const handleDifficultyChange = (diff: string) => {
    if (diff === selectedDifficulty) return;
    setSelectedDifficulty(diff);
    generateQuestions(documents, selectedRole, diff, selectedType, selectedSeniority, selectedDuration, focusAreas);
  };

  const handleDurationChange = (dur: string) => {
    if (dur === selectedDuration) return;
    setSelectedDuration(dur);
    generateQuestions(documents, selectedRole, selectedDifficulty, selectedType, selectedSeniority, dur, focusAreas);
  };

  // Available Options Data
  const roleOptions = [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Software Engineer",
    "DevOps Engineer",
    "Data Analyst",
    "Machine Learning Engineer",
    "System Design",
  ];

  const seniorityOptions = [
    { id: "Junior", title: "Junior", desc: "0–2 Years Experience" },
    { id: "Mid-Level", title: "Mid-Level", desc: "3–5 Years Experience" },
    { id: "Senior", title: "Senior", desc: "5–8 Years Experience" },
    { id: "Lead / Staff", title: "Lead / Staff", desc: "8+ Years Experience" },
  ];

  const typeOptions = [
    {
      id: "Technical Interview",
      title: "Technical Interview",
      desc: "Practice role-specific technical concepts and problem-solving questions.",
      icon: Code,
    },
    {
      id: "Behavioral Interview",
      title: "Behavioral Interview",
      desc: "Practice communication, teamwork, leadership, and situational questions.",
      icon: Users,
    },
    {
      id: "Mixed Interview",
      title: "Mixed Interview",
      desc: "A balanced combination of technical and behavioral questions.",
      icon: Layers,
    },
  ];

  const difficultyOptions = [
    {
      id: "Beginner",
      title: "Beginner",
      desc: "Fundamental questions designed to build confidence.",
    },
    {
      id: "Intermediate",
      title: "Intermediate",
      desc: "Role-focused questions that test practical understanding.",
    },
    {
      id: "Advanced",
      title: "Advanced",
      desc: "Challenging scenario-based and in-depth questions.",
    },
  ];

  const durationOptions = [
    { id: "10 Minutes", title: "10 Minutes", count: "5–6 questions" },
    { id: "20 Minutes", title: "20 Minutes", count: "10–12 questions" },
    { id: "30 Minutes", title: "30 Minutes", count: "15–18 questions" },
  ];

  const availableFocusAreas = getRoleFocusAreas(selectedRole);

  const toggleFocusArea = (area: string) => {
    let updated: string[];
    if (focusAreas.includes(area)) {
      if (focusAreas.length > 1) {
        updated = focusAreas.filter((item) => item !== area);
      } else {
        return;
      }
    } else {
      updated = [...focusAreas, area];
    }
    setFocusAreas(updated);
    generateQuestions(documents, selectedRole, selectedDifficulty, selectedType, selectedSeniority, selectedDuration, updated);
  };

  // Trigger Preparation Overlay Animation & Navigation
  const handleStartInterview = () => {
    const approvedQuestions = questions.filter((q) => q.isApproved !== false);
    const finalQuestions = approvedQuestions.length > 0 ? approvedQuestions : questions;

    saveSessionConfig({
      role: selectedRole,
      type: selectedType,
      difficulty: selectedDifficulty,
      duration: selectedDuration,
      focusAreas,
      cameraAnalysis,
      voiceAnalysis,
      questions: finalQuestions,
      createdAt: new Date().toISOString(),
    });

    setIsPreparing(true);
    setPrepStep(0);

    const stepInterval = setInterval(() => {
      setPrepStep((prev) => {
        if (prev < prepSteps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepInterval);
          setTimeout(() => {
            router.push("/interview/session");
          }, 600);
          return prev;
        }
      });
    }, 550);
  };

  return (
    <AppShell>
      <div className="space-y-8 max-w-7xl mx-auto animate-in fade-in duration-300 relative">
        {/* Page Header & Stepper */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-100 text-[#0879C9] text-xs font-bold uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
              <span>Step 2: Interview Configuration</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
              Set Up Your Interview
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-normal">
              Customize your mock interview experience and let AI calibrate questions tailored to your profile.
            </p>
          </div>

          {/* 4-Step Journey Stepper */}
          <div className="flex items-center gap-1.5 sm:gap-2 bg-white border border-slate-200 p-2 rounded-2xl overflow-x-auto text-xs shrink-0 shadow-sm">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-extrabold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>1 Profile</span>
            </div>

            <span className="text-slate-300 font-bold">→</span>

            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0879C9] text-white font-extrabold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#C7FF4D] animate-pulse" />
              <span>2 Setup</span>
            </div>

            <span className="text-slate-300 font-bold">→</span>

            <div className="flex items-center gap-1 px-3 py-1 text-slate-400 font-semibold">
              <span>3 Mock</span>
            </div>

            <span className="text-slate-300 font-bold">→</span>

            <div className="flex items-center gap-1 px-3 py-1 text-slate-400 font-semibold">
              <span>4 Feedback</span>
            </div>
          </div>
        </div>

        {/* Profile Context Card */}
        <div className="p-5 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center font-extrabold text-white text-lg shadow-2xs shrink-0">
                {profileAnalysis?.detectedSkills?.[0]?.[0] || "AK"}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {profileAnalysis?.structuredData?.candidateName || "Candidate Profile"}
                  </span>
                  {detectedRole ? (
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md">
                      Detected Role: {detectedRole}
                    </span>
                  ) : profileAnalysis?.roleConfidence === "low" ? (
                    <span className="px-2.5 py-0.5 text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 rounded-md flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Role Uncertain — Choose Below
                    </span>
                  ) : null}
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-slate-900 text-white rounded-md">
                    Active: {selectedRole}
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-stone-100 text-slate-700 border border-stone-200 rounded-md">
                    {profileAnalysis?.workExperienceYears
                      ? `${profileAnalysis.workExperienceYears} Years Exp`
                      : "Mid Level Calibrated"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 font-normal">
                  <span className="font-semibold text-slate-700">
                    {profileAnalysis?.detectedSkills?.length ? "Extracted Skills:" : "Focus Skills:"}
                  </span>
                  {(profileAnalysis?.detectedSkills?.length
                    ? profileAnalysis.detectedSkills.slice(0, 7)
                    : focusAreas
                  ).map((sk) => (
                    <span
                      key={sk}
                      className="px-2 py-0.5 rounded bg-stone-100 text-slate-700 text-[10px] border border-stone-200"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowResumeUploader((prev) => !prev)}
                disabled={isAnalyzingResume}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isAnalyzingResume ? "Analyzing Resume..." : documents.some((d) => d.role === "candidate_resume") ? "Replace Resume" : "Upload My Resume"}</span>
              </button>
              <button
                type="button"
                onClick={() => roleSectionRef.current?.scrollIntoView({ behavior: "smooth" })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-50 hover:bg-stone-100 text-slate-700 text-xs font-bold border border-stone-200 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-slate-900" />
                <span>Change Role</span>
              </button>
            </div>
          </div>

          {showResumeUploader && (
            <div className="pt-4 border-t border-stone-100">
              <DocumentUploader
                defaultRole="candidate_resume"
                onDocumentProcessed={handleResumeUploadedOnSetup}
              />
            </div>
          )}

          <div className="pt-3 border-t border-stone-100">
            <p className="text-xs text-slate-500 flex items-center gap-1.5 leading-relaxed">
              <Sparkles className="w-3.5 h-3.5 text-slate-700 shrink-0 fill-current" />
              <span>
                <strong className="font-medium text-slate-700">AI Context Engine:</strong>{" "}
                Questions are calibrated specifically for <strong>{selectedRole}</strong> ({selectedDifficulty}) using{" "}
                {generationStatus.source === "gemini" ? "Gemini 2.5 Flash AI" : "Role Blueprint"} grounded in candidate background.
              </span>
            </p>
          </div>
        </div>

        {/* Configuration Body Layout (8 cols left, 4 cols right summary) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Configuration Form Sections (8 cols) */}
          <div className="lg:col-span-8 space-y-8">
            {/* SECTION 1 — TARGET ROLE */}
            <div ref={roleSectionRef} className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Code className="w-4 h-4 text-slate-900" />
                  What role are you preparing for?
                </h2>
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  Questions will calibrate based on expectations for this role
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {roleOptions.map((role) => {
                  const isSelected = selectedRole === role;
                  return (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role)}
                      className={`p-3.5 rounded-2xl border text-left text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? "bg-sky-50 border-[#0879C9] text-[#0879C9] shadow-xs ring-1 ring-[#0879C9]"
                          : "bg-white border-slate-200 text-slate-700 hover:border-[#0879C9]/50 hover:bg-slate-50"
                      }`}
                    >
                      <span>{role}</span>
                      {isSelected && <Check className="w-4 h-4 text-[#0879C9] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 2 — TARGET SENIORITY LEVEL */}
            <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-slate-900" />
                  Target Seniority Level
                </h2>
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  Calibrate question complexity, architectural scope, and expectations to your experience level
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {seniorityOptions.map((sen) => {
                  const isSelected = selectedSeniority === sen.id;
                  return (
                    <button
                      key={sen.id}
                      onClick={() => handleSeniorityChange(sen.id)}
                      className={`p-3.5 rounded-2xl border text-left space-y-1 transition-all cursor-pointer ${
                        isSelected
                          ? "bg-slate-900 border-slate-900 text-white shadow-2xs"
                          : "bg-white border-stone-200 text-slate-600 hover:border-stone-400 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-extrabold ${isSelected ? "text-white" : "text-slate-900"}`}>
                          {sen.title}
                        </span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <p className={`text-[10px] leading-tight font-normal ${isSelected ? "text-stone-300" : "text-slate-500"}`}>
                        {sen.desc}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 3 — INTERVIEW TYPE */}
            <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-900" />
                  What would you like to practice?
                </h2>
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  Select your primary question category format
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {typeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const isSelected = selectedType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => handleTypeChange(opt.id)}
                      className={`p-4 rounded-2xl border text-left space-y-2 transition-all cursor-pointer group ${
                        isSelected
                          ? "bg-stone-900 border-slate-900 text-white shadow-2xs"
                          : "bg-white border-stone-200 text-slate-600 hover:border-stone-400 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div
                          className={`p-2.5 rounded-xl border ${
                            isSelected
                              ? "bg-white text-black border-white"
                              : "bg-stone-100 text-slate-500 border-stone-200 group-hover:text-slate-700"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>

                      <div>
                        <div className={`text-xs font-bold mb-1 ${isSelected ? "text-white" : "text-slate-900"}`}>{opt.title}</div>
                        <p className={`text-[11px] leading-relaxed font-normal ${isSelected ? "text-stone-300" : "text-slate-500"}`}>{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 4 — DIFFICULTY */}
            <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-slate-900" />
                  Choose your difficulty
                </h2>
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  Adjust question complexity and evaluation strictness
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {difficultyOptions.map((diff) => {
                  const isSelected = selectedDifficulty === diff.id;
                  return (
                    <button
                      key={diff.id}
                      onClick={() => handleDifficultyChange(diff.id)}
                      className={`p-4 rounded-2xl border text-left space-y-2 transition-all cursor-pointer ${
                        isSelected
                          ? "bg-slate-900 border-slate-900 text-white shadow-2xs"
                          : "bg-white border-stone-200 text-slate-600 hover:border-stone-400 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-extrabold ${isSelected ? "text-white" : "text-slate-900"}`}>{diff.title}</span>
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>
                      <p className={`text-[11px] leading-relaxed font-normal ${isSelected ? "text-stone-300" : "text-slate-500"}`}>{diff.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 5 — INTERVIEW DURATION */}
            <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-slate-900" />
                  How long should your interview be?
                </h2>
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  Pace and estimated question set size
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {durationOptions.map((dur) => {
                  const isSelected = selectedDuration === dur.id;
                  return (
                    <button
                      key={dur.id}
                      onClick={() => handleDurationChange(dur.id)}
                      className={`p-4 rounded-2xl border text-left space-y-1 transition-all cursor-pointer ${
                        isSelected
                          ? "bg-slate-900 border-slate-900 text-white shadow-2xs"
                          : "bg-white border-stone-200 text-slate-600 hover:border-stone-400 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${isSelected ? "text-white" : "text-slate-900"}`}>{dur.title}</span>
                        {isSelected && <Check className="w-4 h-4 text-white" />}
                      </div>
                      <p className={`text-[11px] font-bold ${isSelected ? "text-emerald-400" : "text-slate-700"}`}>{dur.count}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 6 — INTERVIEW FOCUS */}
            <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-slate-900" />
                  Customize your interview focus
                </h2>
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  Select multiple key topic areas to emphasize during questions
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {availableFocusAreas.map((area) => {
                  const isSelected = focusAreas.includes(area);
                  return (
                    <button
                      key={area}
                      onClick={() => toggleFocusArea(area)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? "bg-slate-900 text-white shadow-2xs border border-slate-900"
                          : "bg-stone-50 text-slate-600 border border-stone-200 hover:border-stone-300 hover:bg-stone-100"
                      }`}
                    >
                      <span>{area}</span>
                      {isSelected ? (
                        <Check className="w-3.5 h-3.5 text-white" />
                      ) : (
                        <span className="text-slate-400 text-[10px]">+</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 7 — INTERVIEW EXPERIENCE TOGGLES */}
            <div className="p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-slate-900" />
                  Simulated AI Signals & Analytics
                </h2>
                <p className="text-xs text-slate-500 font-normal mt-0.5">
                  Enable simulated real-time telemetry tracking during the interview room session
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Camera Toggle */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <Camera className="w-3.5 h-3.5 text-slate-900" />
                      Camera Analysis
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
                      Track eye contact and facial engagement during the interview.
                    </p>
                  </div>

                  <button
                    onClick={() => setCameraAnalysis(!cameraAnalysis)}
                    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 cursor-pointer ${
                      cameraAnalysis ? "bg-slate-900" : "bg-stone-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-2xs transition-transform ${
                        cameraAnalysis ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {/* Voice Toggle */}
                <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <Mic className="w-3.5 h-3.5 text-slate-900" />
                      Voice Analysis
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-normal">
                      Analyze speech fluency, pace, and vocal confidence.
                    </p>
                  </div>

                  <button
                    onClick={() => setVoiceAnalysis(!voiceAnalysis)}
                    className={`w-11 h-6 rounded-full transition-colors relative shrink-0 p-0.5 cursor-pointer ${
                      voiceAnalysis ? "bg-slate-900" : "bg-stone-300"
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow-2xs transition-transform ${
                        voiceAnalysis ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* QUESTION REVIEW & SELECTION MATRIX */}
            <QuestionReviewMatrix
              questions={questions}
              onQuestionsChange={setQuestions}
              onRegenerateAll={() =>
                generateQuestions(
                  documents,
                  selectedRole,
                  selectedDifficulty,
                  selectedType,
                  selectedSeniority,
                  selectedDuration,
                  focusAreas
                )
              }
              isLoading={isGeneratingQuestions}
              targetRole={selectedRole}
              difficulty={selectedDifficulty}
              generationSource={generationStatus.source}
            />
          </div>

          {/* Sticky Summary Panel (4 cols) */}
          <div className="lg:col-span-4">
            <div className="sticky top-20 p-6 rounded-2xl bg-white border border-stone-200/80 shadow-2xs space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-slate-900 fill-current" />
                  Your Interview Summary
                </h3>
                <p className="text-xs text-slate-500 font-normal mt-0.5">Live configuration summary</p>
              </div>

              {/* Summary Items List */}
              <div className="space-y-3.5 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <span className="text-slate-500 font-medium">Role</span>
                  <span className="text-slate-900 font-bold">{selectedRole}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <span className="text-slate-500 font-medium">Seniority</span>
                  <span className="text-slate-900 font-bold">{selectedSeniority}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <span className="text-slate-500 font-medium">Interview Type</span>
                  <span className="text-slate-900 font-bold">{selectedType}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <span className="text-slate-500 font-medium">Difficulty</span>
                  <span className="text-slate-900 font-bold">{selectedDifficulty}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <span className="text-slate-500 font-medium">Duration</span>
                  <span className="text-emerald-700 font-bold">{selectedDuration}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <span className="text-slate-500 font-medium">Question Plan</span>
                  <span className="text-slate-900 font-bold">
                    {questions.filter((q) => q.isApproved !== false).length} Questions
                  </span>
                </div>

                <div className="pb-2 border-b border-stone-100 space-y-1.5">
                  <span className="text-slate-500 font-medium block">Selected Focus Areas</span>
                  <div className="flex flex-wrap gap-1">
                    {focusAreas.map((f) => (
                      <span key={f} className="px-2 py-0.5 rounded bg-stone-100 text-slate-900 border border-stone-300 text-[10px] font-bold">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <span className="text-slate-500 font-medium">Camera Analysis</span>
                  <span className={cameraAnalysis ? "text-emerald-700 font-bold" : "text-slate-400 font-semibold"}>
                    {cameraAnalysis ? "Enabled" : "Disabled"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-500 font-medium">Voice Analysis</span>
                  <span className={voiceAnalysis ? "text-emerald-700 font-bold" : "text-slate-400 font-semibold"}>
                    {voiceAnalysis ? "Enabled" : "Disabled"}
                  </span>
                </div>
              </div>

              {/* Primary Action CTA */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleStartInterview}
                  aria-label="Start AI Mock Interview Session"
                  className="w-full py-4 rounded-full bg-[#C7FF4D] hover:bg-[#D6FF73] text-[#092C4C] text-xs sm:text-sm font-black shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#0879C9] focus-visible:outline-none"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Start AI Mock Interview</span>
                </button>
                <p className="text-[10px] text-slate-400 text-center leading-relaxed font-normal">
                  Your personalized interview questions will be calibrated based on your profile.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Preparation Sequence Modal Overlay */}
        {isPreparing && (
          <div className="fixed inset-0 z-50 bg-[#092C4C]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
            <div className="max-w-md w-full p-8 rounded-3xl bg-[#092C4C] border border-sky-400/30 text-center space-y-6 shadow-2xl relative text-white">
              <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/15 p-0.5 mx-auto flex items-center justify-center text-[#C7FF4D] shadow-sm">
                <Cpu className="w-8 h-8 animate-spin text-[#C7FF4D]" />
              </div>

              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-sky-200 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-[#C7FF4D] fill-current" />
                  <span>AI Preparation Engine</span>
                </div>
                <h3 className="text-xl font-black text-white">Preparing Your Session</h3>
                <p className="text-xs text-sky-200 font-mono font-bold">
                  {prepSteps[prepStep]}
                </p>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden p-0.5 border border-white/15">
                <div
                  className="h-full bg-gradient-to-r from-[#0879C9] to-[#C7FF4D] rounded-full transition-all duration-300"
                  style={{
                    width: `${((prepStep + 1) / prepSteps.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
