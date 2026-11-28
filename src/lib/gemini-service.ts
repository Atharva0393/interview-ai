import { GoogleGenAI } from "@google/genai";
import {
  CandidateProfileAnalysis,
  AIQuestion,
  AIAnswerEvaluation,
  SessionResultReport,
  QuestionSessionAnalytics,
  SpeechMetrics,
  GazeMetrics,
} from "./types";
import { getRoleFallbackQuestions, getRoleBlueprint } from "./role-blueprints";
import { extractStructuredResumeData } from "./document-processing";

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey.includes("your-api-key")) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

const GEMINI_MODELS = ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];

async function generateGeminiJsonWithRetry(ai: GoogleGenAI, prompt: string, maxAttempts = 2): Promise<string> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    for (const model of GEMINI_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
          },
        });
        return response.text || "";
      } catch (err: unknown) {
        lastError = err;
        const status = (err as { status?: number })?.status;
        // On 404/429/503 try the next model immediately before backing off
        if (status === 404 || status === 429 || status === 503) {
          console.warn(`Gemini model ${model} returned ${status}, trying next model...`);
          continue;
        }
        throw err;
      }
    }
    if (attempt < maxAttempts) {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }
  throw lastError;
}

// Known technical keywords to ground truthful fallback extraction
const COMMON_SKILLS = [
  "React", "Next.js", "TypeScript", "JavaScript", "Python", "Go", "Golang", "Java",
  "C++", "C#", "Rust", "Node.js", "Express", "FastAPI", "Django", "GraphQL",
  "PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker", "Kubernetes", "AWS",
  "GCP", "Azure", "CI/CD", "Tailwind CSS", "Redux", "Kafka", "RabbitMQ", "Microservices",
  "REST APIs", "System Design", "Distributed Systems", "Machine Learning", "PyTorch",
  "SQL", "Pandas", "NumPy", "Tableau", "Power BI", "dbt", "Snowflake", "BigQuery",
  "ETL", "A/B Testing", "Statistics", "Data Modeling", "Airflow", "Product Metrics"
];

function extractGroundedFallbackSkills(text: string): string[] {
  const matched = COMMON_SKILLS.filter((skill) =>
    new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(text)
  );
  return matched.length > 0 ? matched.slice(0, 8) : ["Technical Problem Solving", "Software Engineering"];
}

function detectGroundedRole(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("product analyst") || t.includes("product analytics")) return "Product Analyst";
  if (t.includes("data analyst") || t.includes("business intelligence") || t.includes("bi analyst")) return "Data Analyst";
  if (t.includes("full stack") || t.includes("fullstack")) return "Full Stack Developer";
  if (t.includes("frontend") || t.includes("front end") || t.includes("ui engineer")) return "Frontend Developer";
  if (t.includes("backend") || t.includes("back end") || t.includes("distributed systems")) return "Backend Developer";
  if (t.includes("devops") || t.includes("cloud") || t.includes("site reliability") || t.includes("sre")) return "DevOps / Infrastructure Engineer";
  if (t.includes("machine learning") || t.includes("data scientist") || t.includes("ai engineer")) return "Machine Learning Engineer";
  if (t.includes("data engineer") || t.includes("etl pipeline")) return "Data Engineer";
  return "Software Engineer";
}

export async function analyzeResumeWithGemini(
  resumeText: string,
  jobDescriptionText?: string,
  fileName: string = "Uploaded_Resume.pdf",
  documentId?: string
): Promise<CandidateProfileAnalysis> {
  const trimmed = (resumeText || "").trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;

  // Reject empty documents (fewer than 5 words)
  if (wordCount < 5) {
    throw new Error(
      "The uploaded resume contains insufficient or unreadable text (fewer than 5 words). AI profile analysis cannot be generated from an empty document."
    );
  }

  const structured = extractStructuredResumeData(trimmed);
  const ai = getGeminiClient();

  if (!ai) {
    // Generate truthful fallback analysis grounded directly in the candidate's actual text
    const detectedSkills =
      structured.technicalSkills.length > 0
        ? structured.technicalSkills
        : extractGroundedFallbackSkills(trimmed);
    const targetRole = detectGroundedRole(trimmed);

    return {
      documentId,
      fileName,
      uploadDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      score: 82,
      targetRole,
      workExperienceYears: structured.yearsOfExperience ?? 3,
      detectedSkills,
      missingSkills: ["Cloud Observability", "System Architecture Documentation"],
      strengths: [`Demonstrated hands-on experience in ${detectedSkills.slice(0, 3).join(", ")}`],
      recommendations: ["Quantify technical project outcomes using specific business or performance metrics"],
      education: structured.education.length > 0 ? structured.education.map((e) => e.degree) : ["B.S. in Computer Science or related degree"],
      projects: structured.projects,
      potentialFollowUpAreas: [`Architecture and state management trade-offs in ${detectedSkills[0] || "core stack"}`],
      structuredData: structured,
      isAiGenerated: false,
      source: "fallback",
    };
  }

  try {
    const prompt = `
You are an expert AI technical recruiter and engineering evaluator.
Analyze the following candidate resume text ${jobDescriptionText ? "against the target job description" : ""}.

RESUME TEXT:
"""
${trimmed.slice(0, 10000)}
"""

${jobDescriptionText ? `TARGET JOB DESCRIPTION:\n"""\n${jobDescriptionText.slice(0, 4000)}\n"""` : ""}

Respond ONLY with valid JSON matching this exact structure:
{
  "candidateName": "<full name from resume or null>",
  "score": <number 0-100 indicating resume match/strength>,
  "targetRole": "<detected primary job role e.g. Frontend Developer, Backend Developer, Full Stack Developer, DevOps Engineer, Data Analyst, Machine Learning Engineer, System Design, or Software Engineer>",
  "secondaryRoles": ["<secondary role 1>", "<secondary role 2>"],
  "roleConfidence": "<high | medium | low>",
  "experienceLevel": "<Junior | Mid-Level | Senior | Lead>",
  "workExperienceYears": <estimated years of experience number>,
  "detectedSkills": ["<skill1>", "<skill2>", ...],
  "programmingLanguages": ["<language1>", "<language2>", ...],
  "frameworksAndTechnologies": ["<framework1>", "<framework2>", ...],
  "projects": [
    {
      "name": "<project title>",
      "description": "<concise project summary>",
      "technologies": ["<tech1>", "<tech2>"]
    }
  ],
  "workExperience": [
    {
      "role": "<job title>",
      "company": "<company name>",
      "duration": "<dates or duration>",
      "highlights": ["<key achievement>"]
    }
  ],
  "missingSkills": ["<missing1>", "<missing2>", ...],
  "strengths": ["<strength1>", "<strength2>", ...],
  "recommendations": ["<rec1>", "<rec2>", ...],
  "education": ["<degree or school>"],
  "areasOfExpertise": ["<area1>", "<area2>"],
  "potentialFollowUpAreas": ["<area1>", "<area2>"]
}
`;

    const jsonText = await generateGeminiJsonWithRetry(ai, prompt, 2) || "";
    const parsed = JSON.parse(jsonText);

    const mergedProjects =
      Array.isArray(parsed.projects) && parsed.projects.length > 0
        ? parsed.projects.map((p: { name?: string; title?: string; description?: string; technologies?: string[]; tech?: string[] }) => ({
            title: p.title || p.name || "Project",
            description: p.description || "",
            tech: Array.isArray(p.tech) ? p.tech : Array.isArray(p.technologies) ? p.technologies : [],
          }))
        : structured.projects;

    const mergedStructured = {
      ...structured,
      candidateName: parsed.candidateName || structured.candidateName,
      technicalSkills:
        Array.isArray(parsed.detectedSkills) && parsed.detectedSkills.length > 0
          ? parsed.detectedSkills
          : structured.technicalSkills,
      programmingLanguages:
        Array.isArray(parsed.programmingLanguages) && parsed.programmingLanguages.length > 0
          ? parsed.programmingLanguages
          : structured.programmingLanguages,
      frameworks:
        Array.isArray(parsed.frameworksAndTechnologies) && parsed.frameworksAndTechnologies.length > 0
          ? parsed.frameworksAndTechnologies
          : structured.frameworks,
      toolsAndTechnologies:
        Array.isArray(parsed.frameworksAndTechnologies) && parsed.frameworksAndTechnologies.length > 0
          ? parsed.frameworksAndTechnologies
          : structured.toolsAndTechnologies,
      projects: mergedProjects,
      workExperience:
        Array.isArray(parsed.workExperience) && parsed.workExperience.length > 0
          ? parsed.workExperience
          : structured.workExperience,
    };

    const expertise = Array.isArray(parsed.areasOfExpertise) && parsed.areasOfExpertise.length > 0
      ? parsed.areasOfExpertise
      : Array.isArray(parsed.potentialFollowUpAreas)
      ? parsed.potentialFollowUpAreas
      : ["State management trade-offs"];

    return {
      documentId,
      fileName,
      uploadDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      score: typeof parsed.score === "number" ? parsed.score : 85,
      targetRole: parsed.targetRole || detectGroundedRole(trimmed),
      secondaryRoles: Array.isArray(parsed.secondaryRoles) ? parsed.secondaryRoles : [],
      roleConfidence: parsed.roleConfidence === "low" || parsed.roleConfidence === "medium" || parsed.roleConfidence === "high" ? parsed.roleConfidence : "high",
      workExperienceYears: typeof parsed.workExperienceYears === "number" ? parsed.workExperienceYears : (structured.yearsOfExperience ?? 2),
      detectedSkills: Array.isArray(parsed.detectedSkills) && parsed.detectedSkills.length > 0
        ? parsed.detectedSkills
        : structured.technicalSkills.length > 0 ? structured.technicalSkills : extractGroundedFallbackSkills(trimmed),
      missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : ["CI/CD Automation", "Distributed Caching"],
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : ["Strong technical stack experience"],
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : ["Include measurable metrics in interview stories"],
      education: Array.isArray(parsed.education) && parsed.education.length > 0 ? parsed.education : structured.education.map((e) => e.degree),
      projects: mergedProjects,
      potentialFollowUpAreas: expertise,
      structuredData: mergedStructured,
      isAiGenerated: true,
      source: "gemini",
    };
  } catch (error) {
    console.error("Gemini analyzeResume error:", error);
    const detectedSkills =
      structured.technicalSkills.length > 0
        ? structured.technicalSkills
        : extractGroundedFallbackSkills(trimmed);
    const targetRole = detectGroundedRole(trimmed);

    return {
      documentId,
      fileName,
      uploadDate: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      score: 82,
      targetRole,
      workExperienceYears: structured.yearsOfExperience ?? 3,
      detectedSkills,
      missingSkills: ["Cloud Infrastructure", "Performance Profiling"],
      strengths: [`Applied technical proficiency in ${detectedSkills.slice(0, 3).join(", ")}`],
      recommendations: ["Prepare quantified impact anecdotes following the STAR method"],
      education: structured.education.length > 0 ? structured.education.map((e) => e.degree) : ["B.S. in Computer Science"],
      projects: structured.projects,
      potentialFollowUpAreas: ["Scalability patterns and failure modes"],
      structuredData: structured,
      isAiGenerated: false,
      source: "fallback",
    };
  }
}

export async function generatePersonalizedQuestionsWithGemini(params: {
  userId?: string;
  documentId?: string;
  role: string;
  category?: string;
  difficulty?: string;
  experienceLevel?: string;
  seniorityLevel?: string;
  questionCount?: number;
  duration?: string;
  candidateResumeText?: string;
  candidateProfile?: CandidateProfileAnalysis;
  jobDescriptionText?: string;
  knowledgePassages?: string[];
  focusAreas?: string[];
}): Promise<AIQuestion[]> {
  const blueprint = getRoleBlueprint(params.role);
  const targetFocus =
    params.focusAreas && params.focusAreas.length > 0
      ? params.focusAreas
      : blueprint.defaultFocusAreas;

  const count = Math.min(Math.max(params.questionCount || 5, 3), 15);
  const difficulty = params.difficulty || "Intermediate";
  const category = params.category || "Mixed Interview";
  const seniority =
    params.seniorityLevel || params.experienceLevel || (difficulty === "Advanced" ? "Senior" : difficulty === "Beginner" ? "Junior" : "Mid-Level");

  const ai = getGeminiClient();

  if (!ai) {
    // Return grounded role-specific questions calibrated for the exact selected role and difficulty
    return getRoleFallbackQuestions(params.role, difficulty, targetFocus, params.candidateResumeText);
  }

  const prompt = `
You are a principal technical interviewer at a top technology company.
Generate ${count} personalized, realistic, and highly role-specific interview questions for a candidate based strictly on the target role, seniority level, and candidate resume evidence.

INTERVIEW PARAMETERS:
- TARGET ROLE: ${blueprint.role}
- SENIORITY LEVEL: ${seniority}
- DIFFICULTY LEVEL: ${difficulty}
- INTERVIEW CATEGORY: ${category}
- SELECTED FOCUS AREAS: ${targetFocus.join(", ")}

BLUEPRINT COMPETENCIES FOR ${blueprint.role.toUpperCase()}:
${blueprint.competencies.map((c: string) => `- ${c}`).join("\n")}

STRICT BLUEPRINT GUIDELINES FOR ${blueprint.role.toUpperCase()}:
${blueprint.promptGuidance}
- The questions MUST directly assess ${blueprint.role} domain capabilities.
- NEVER ask frontend CSS/HTML/React questions for Backend Developer, DevOps Engineer, Machine Learning Engineer, or Data Analyst unless directly applicable to client data consumption.
- NEVER ask database indexing or infrastructure questions for Frontend Developer unless directly related to client-side caching or state.
- Tailor question depth and expectations to the "${seniority}" seniority level and "${difficulty}" difficulty.
- Do NOT hallucinate or invent companies, projects, or achievements not present in the candidate resume excerpt.

RESUME-AWARE PERSONALIZATION:
${
  params.candidateResumeText && params.candidateResumeText.trim().length > 10
    ? `Analyze the following candidate resume excerpt:
1. Extract actual programming languages, frameworks, databases, tools, work history, and projects.
2. Ground questions in the candidate's real experience:
   - If they built a React application, ask about component decomposition, state management, and performance bottlenecks.
   - If they worked with Node.js/Go/Python backends, ask about API contracts, concurrency, database query plans, and error boundaries.
   - If they listed Data Analysis/SQL, ask about query optimization, metrics definition, and data anomaly handling.
   - If they listed DevOps/Cloud, ask about CI/CD pipelines, container orchestration, Terraform state, and reliability incidents.
3. Explicitly cite the specific project, tool, or achievement from the resume in the "resumeReference" field.

CANDIDATE RESUME EXCERPT:
"""
${params.candidateResumeText.slice(0, 6000)}
"""${
  params.candidateProfile
    ? `

ANALYZED CANDIDATE PROFILE SUMMARY:
- Detected Skills: ${params.candidateProfile.detectedSkills?.join(", ") || "N/A"}
- Years of Experience: ${params.candidateProfile.workExperienceYears ?? "N/A"}
- Projects: ${params.candidateProfile.projects?.map((p) => `${p.title} (${p.tech?.join(", ") || ""})`).join("; ") || "N/A"}
- Expertise / Follow-up Areas: ${params.candidateProfile.potentialFollowUpAreas?.join(", ") || "N/A"}`
    : ""
}`
    : "No resume was provided. Generate foundational, scenario-based, and architectural questions calibrated strictly for the target role and seniority."
}

${params.jobDescriptionText ? `TARGET JOB DESCRIPTION EXCERPT:\n"""\n${params.jobDescriptionText.slice(0, 3000)}\n"""` : ""}
${params.knowledgePassages && params.knowledgePassages.length > 0 ? `KNOWLEDGE BASE PASSAGES:\n"""\n${params.knowledgePassages.join("\n---\n").slice(0, 4000)}\n"""` : ""}

QUESTION MIX REQUIREMENTS:
Provide a balanced combination across the ${count} questions:
1. Conceptual questions (testing underlying principles)
2. Practical technical questions (implementation patterns, APIs, algorithms)
3. Resume/project-based questions (drilling into candidate's listed projects & stack)
4. Scenario-based questions (debugging, latency spikes, production incidents)
5. Problem-solving questions (trade-offs between architectural approaches)
6. Behavioral STAR questions (handling engineering disagreements or project delivery)

Respond ONLY with valid JSON matching this exact structure:
[
  {
    "number": 1,
    "question": "<detailed, professional interview question text>",
    "targetRole": "${blueprint.role}",
    "category": "<Technical | Behavioral | System Design>",
    "difficulty": "<Easy | Medium | Hard>",
    "focusArea": "<focus area from the selected list>",
    "questionType": "<conceptual | practical | resume_project | scenario | problem_solving | behavioral>",
    "relevanceReason": "<why this question is critical for ${blueprint.role}>",
    "resumeReference": "<specific resume project, stack item, or achievement referenced, or 'Role benchmark' if none>",
    "expectedEvaluationCriteria": ["<key criterion 1>", "<key criterion 2>", "<key criterion 3>", "<key criterion 4>"],
    "suggestedFollowUps": ["<follow-up probe 1>", "<follow-up probe 2>"]
  }
]
`;

  // Up to 2 attempts for robustness against malformed responses or transient 429/503
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const jsonText = (await generateGeminiJsonWithRetry(ai, prompt, 1)) || "[]";
      const parsed = JSON.parse(jsonText);

      if (Array.isArray(parsed) && parsed.length >= 3) {
        const validated: AIQuestion[] = parsed
          .filter(
            (item: unknown): item is Record<string, unknown> =>
              typeof item === "object" &&
              item !== null &&
              typeof (item as Record<string, unknown>).question === "string" &&
              ((item as Record<string, unknown>).question as string).trim().length >= 15
          )
          .map((item: Record<string, unknown>, idx: number) => {
            const rawCat = String(item.category || "Technical");
            const categoryMapped =
              rawCat.includes("Behavioral")
                ? "Behavioral"
                : rawCat.includes("System Design")
                ? "System Design"
                : "Technical";

            const rawDiff = String(item.difficulty || difficulty);
            const difficultyMapped: "Easy" | "Medium" | "Hard" =
              rawDiff.toLowerCase().includes("easy") || rawDiff.toLowerCase().includes("beginner")
                ? "Easy"
                : rawDiff.toLowerCase().includes("hard") || rawDiff.toLowerCase().includes("advanced")
                ? "Hard"
                : "Medium";

            const focus =
              (item.focusArea as string) ||
              (item.competency as string) ||
              targetFocus[idx % targetFocus.length] ||
              "Core Technical";

            const resumeRef =
              (item.resumeReference as string) ||
              (item.evidence as string) ||
              (params.candidateResumeText
                ? "Grounded in candidate's extracted resume context"
                : "Role benchmark requirements");

            const evalCriteria =
              Array.isArray(item.expectedEvaluationCriteria) && item.expectedEvaluationCriteria.length > 0
                ? (item.expectedEvaluationCriteria as string[])
                : Array.isArray(item.expectedKeyPoints) && item.expectedKeyPoints.length > 0
                ? (item.expectedKeyPoints as string[])
                : ["Technical accuracy", "Depth of explanation", "Awareness of trade-offs"];

            const followUps =
              Array.isArray(item.suggestedFollowUps) && item.suggestedFollowUps.length > 0
                ? (item.suggestedFollowUps as string[])
                : ["What trade-offs did you consider?", "How would you verify this in production?"];

            const rawQType = String(item.questionType || "");
            const qType: AIQuestion["questionType"] = [
              "conceptual",
              "practical",
              "resume_project",
              "scenario",
              "problem_solving",
              "behavioral",
            ].includes(rawQType)
              ? (rawQType as AIQuestion["questionType"])
              : idx === 0
              ? "conceptual"
              : idx === 1
              ? "practical"
              : idx === 2
              ? "resume_project"
              : idx === 3
              ? "scenario"
              : "behavioral";

            return {
              id: `q_gen_${Date.now()}_${idx}`,
              number: idx + 1,
              question: ((item.question as string) || "").trim(),
              targetRole: blueprint.role,
              category: categoryMapped,
              difficulty: difficultyMapped,
              competency: focus,
              focusArea: focus,
              relevanceReason:
                (item.relevanceReason as string) ||
                `Assessing core competency for ${blueprint.role} (${seniority} level).`,
              evidence: resumeRef,
              resumeReference: resumeRef,
              expectedKeyPoints: evalCriteria,
              evaluationCriteria: evalCriteria,
              suggestedFollowUps: followUps,
              questionType: qType,
              seniorityLevel: seniority,
              isApproved: true,
              isCustom: false,
              isAiGenerated: true,
              source: "gemini",
            };
          });

        if (validated.length >= 3) {
          return validated;
        }
      }
    } catch (attemptErr: unknown) {
      console.warn(`Gemini generation attempt ${attempt} failed:`, attemptErr);
      if (attempt === 2) break;
      const status = (attemptErr as { status?: number })?.status;
      await new Promise((r) => setTimeout(r, status === 429 ? 3500 : 1000));
    }
  }

  // Grounded role-specific fallback if Gemini is unconfigured or failed validation
  console.warn(`Falling back to role-specific questions for "${blueprint.role}"`);
  return getRoleFallbackQuestions(params.role, difficulty, targetFocus, params.candidateResumeText);
}

export interface AnswerEvaluationParams {
  questionId: string;
  questionText: string;
  candidateAnswer: string;
  category?: "Technical" | "Behavioral" | "System Design" | "Domain Specific" | string;
  questionType?: string;
  expectedKeyPoints?: string[];
  evaluationCriteria?: string[];
  role?: string;
  seniority?: string;
  difficulty?: string;
  resumeContext?: string;
  isSkipped?: boolean;
  durationSeconds?: number;
}

export function evaluateAnswerWithGroundedHeuristics(
  params: AnswerEvaluationParams
): AIAnswerEvaluation {
  const isBehavioral =
    params.category?.toLowerCase() === "behavioral" ||
    params.questionType?.toLowerCase() === "behavioral";

  const expected = params.expectedKeyPoints && params.expectedKeyPoints.length > 0
    ? params.expectedKeyPoints
    : ["Core concept explanation", "Practical implementation details", "Edge cases or trade-offs"];

  // 1. Explicitly Skipped or Empty Answer
  if (params.isSkipped || !params.candidateAnswer || !params.candidateAnswer.trim()) {
    return {
      questionId: params.questionId,
      questionText: params.questionText,
      candidateAnswer: params.candidateAnswer?.trim() || "Question was skipped by candidate.",
      category: params.category || "Technical",
      questionType: params.questionType,
      isSkipped: true,
      score: 0,
      technicalScore: 0,
      communicationScore: 0,
      problemSolvingScore: 0,
      conceptualScore: 0,
      confidenceScore: 0,
      relevanceScore: 0,
      depthScore: 0,
      keyPointsCovered: [],
      keyPointsMissed: expected,
      missingConcepts: expected.slice(0, 3),
      starEvaluation: {
        situation: false,
        task: false,
        action: false,
        result: false,
        applicable: isBehavioral,
      },
      feedback: "This question was skipped without an answer. In an actual interview, attempt to structure your initial thoughts or ask clarifying questions rather than leaving the question blank.",
      improvementTip: "Practice talking through initial concepts even when uncertain to demonstrate your structured problem-solving approach.",
      strongerAnswerExample: `Example Strong Answer: When asked "${params.questionText}", a strong response addresses ${expected.join(", ")}.`,
      recommendedTopics: [params.role ? `${params.role} Core Principles` : "Core Fundamentals"],
      strengths: [],
      improvements: ["Address all interview questions, even with partial reasoning or clarifying questions."],
      roleCalibrationNotes: "Score 0 assigned due to skipped question without answer content.",
      isAiGenerated: false,
      source: "fallback",
      submittedAt: new Date().toISOString(),
      durationSeconds: params.durationSeconds || 0,
    };
  }

  const rawAnswer = params.candidateAnswer.trim();
  const lowerAnswer = rawAnswer.toLowerCase();
  const words = rawAnswer.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Extract key search terms from expected points and question
  const questionWords = params.questionText
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !["what", "when", "how", "explain", "describe", "would", "your", "with", "this", "that"].includes(w));

  const expectedWords = expected
    .join(" ")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3);

  const allKeyTerms = Array.from(new Set([...questionWords, ...expectedWords]));

  // Check whole-word term matches in answer
  const matchedTerms = allKeyTerms.filter((term) =>
    new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(rawAnswer)
  );
  const matchRatio = allKeyTerms.length > 0 ? matchedTerms.length / allKeyTerms.length : 0.5;

  // 2. Irrelevant / Off-topic answer check
  const isVeryShort = wordCount < 10;
  const isCompletelyIrrelevant =
    wordCount >= 8 &&
    matchedTerms.length === 0 &&
    !COMMON_SKILLS.some((skill) =>
      new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(rawAnswer)
    );

  if (isCompletelyIrrelevant) {
    return {
      questionId: params.questionId,
      questionText: params.questionText,
      candidateAnswer: rawAnswer,
      category: params.category || "Technical",
      questionType: params.questionType,
      isSkipped: false,
      score: 15,
      technicalScore: 10,
      communicationScore: Math.min(65, Math.round(wordCount * 1.5)),
      problemSolvingScore: 10,
      conceptualScore: 10,
      confidenceScore: 40,
      relevanceScore: 10,
      depthScore: 10,
      keyPointsCovered: [],
      keyPointsMissed: expected,
      missingConcepts: expected.slice(0, 3),
      starEvaluation: {
        situation: false,
        task: false,
        action: false,
        result: false,
        applicable: isBehavioral,
      },
      feedback: "The answer provided is unrelated to the question asked. Ensure your response directly addresses the technical topic and expected criteria.",
      improvementTip: `Directly address the question topic: "${params.questionText}" rather than unrelated subject matter.`,
      strongerAnswerExample: `Example Strong Answer: An effective answer directly covers: ${expected.join("; ")}.`,
      recommendedTopics: [params.role ? `${params.role} Fundamentals` : "Interview Topic Preparation"],
      strengths: [],
      improvements: ["Stay focused on the prompt and answer the specific question asked."],
      roleCalibrationNotes: "Severe penalty applied due to off-topic response.",
      isAiGenerated: false,
      source: "fallback",
      submittedAt: new Date().toISOString(),
      durationSeconds: params.durationSeconds || 0,
    };
  }

  // 3. Evaluate Expected Points Coverage
  const covered: string[] = [];
  const missed: string[] = [];

  expected.forEach((point) => {
    const pointKeywords = point
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3);
    const hasMatch = pointKeywords.some((kw) => lowerAnswer.includes(kw));
    if (hasMatch) {
      covered.push(point);
    } else {
      missed.push(point);
    }
  });

  // Calculate Base Scores
  const coverageRatio = expected.length > 0 ? covered.length / expected.length : 0.5;
  let baseTechScore = Math.round(40 + coverageRatio * 45 + Math.min(wordCount, 100) * 0.1);

  if (isVeryShort) {
    baseTechScore = Math.min(baseTechScore, 48);
  }

  // Seniority calibration
  const isSenior =
    params.seniority?.toLowerCase().includes("senior") ||
    params.seniority?.toLowerCase().includes("lead") ||
    params.seniority?.toLowerCase().includes("staff");

  if (isSenior && wordCount < 35) {
    baseTechScore = Math.min(baseTechScore, 65);
  }

  const technicalScore = Math.min(95, Math.max(20, baseTechScore));
  const commScore = Math.min(95, Math.max(35, Math.round(45 + Math.min(wordCount, 80) * 0.5 + (coverageRatio > 0.5 ? 10 : 0))));
  const problemSolvingScore = Math.min(95, Math.max(25, Math.round(technicalScore * 0.9 + commScore * 0.1)));
  const conceptualScore = Math.min(95, Math.max(20, Math.round(technicalScore * 0.95)));
  const overallScore = Math.round(technicalScore * 0.55 + commScore * 0.25 + problemSolvingScore * 0.20);

  // Behavioral STAR Evaluation
  let starSituation = false;
  let starTask = false;
  let starAction = false;
  let starResult = false;

  if (isBehavioral) {
    starSituation = /when|at my|in a project|situation|company|faced with|client/i.test(lowerAnswer);
    starTask = /goal|task|responsible|needed to|objective|requirement/i.test(lowerAnswer);
    starAction = /i built|i implemented|i designed|i created|i decided|we refactored|my approach|i led/i.test(lowerAnswer);
    starResult = /resulted|achieved|reduced|improved|increased|%|metric|saved|delivered/i.test(lowerAnswer);
  }

  return {
    questionId: params.questionId,
    questionText: params.questionText,
    candidateAnswer: rawAnswer,
    category: params.category || (isBehavioral ? "Behavioral" : "Technical"),
    questionType: params.questionType,
    isSkipped: false,
    score: overallScore,
    technicalScore,
    communicationScore: commScore,
    problemSolvingScore,
    conceptualScore,
    confidenceScore: Math.min(92, Math.max(50, Math.round(commScore * 0.95))),
    relevanceScore: Math.round(Math.min(95, Math.max(30, 50 + matchRatio * 45))),
    depthScore: Math.round(Math.min(95, Math.max(25, wordCount > 50 ? 80 : wordCount * 1.5))),
    keyPointsCovered: covered.length > 0 ? covered : [expected[0] || "Basic conceptual outline"],
    keyPointsMissed: missed.length > 0 ? missed : ["Architectural edge cases"],
    missingConcepts: missed.slice(0, 3),
    starEvaluation: {
      situation: starSituation,
      task: starTask,
      action: starAction,
      result: starResult,
      applicable: isBehavioral,
    },
    feedback: isVeryShort
      ? "Answer was concise. For stronger technical depth, expand with concrete architectural trade-offs, practical implementation patterns, and edge cases."
      : covered.length > 0
      ? `Good explanation addressing key concepts including ${covered.slice(0, 2).join(" and ")}.`
      : "Answer touched on the topic but lacked specific technical mechanisms and concrete execution steps.",
    improvementTip: missed.length > 0
      ? `Expand on: ${missed[0]}. Explain why this decision is made and any performance or maintainability trade-offs.`
      : "Include quantified metrics (e.g. latency, throughput, error rates) to make your response even stronger.",
    strongerAnswerExample: `Example Strong Answer: When explaining "${params.questionText}", articulate: 1) Core mechanism, 2) Trade-offs, and 3) Practical execution (${expected.slice(0, 2).join(", ")}).`,
    recommendedTopics: [
      params.role ? `${params.role} System Patterns` : "System Design & Architecture",
      expected[0] || "Core Fundamentals",
    ],
    strengths: covered.length > 0 ? [`Demonstrated understanding of ${covered[0]}`] : ["Attempted structured answer"],
    improvements: missed.length > 0 ? [`Deepen coverage of ${missed[0]}`] : ["Discuss architectural trade-offs"],
    roleCalibrationNotes: isSenior
      ? "Calibrated for Senior level: evaluated on trade-offs and edge-case handling."
      : "Calibrated for role competencies and foundational clarity.",
    isAiGenerated: false,
    source: "fallback",
    submittedAt: new Date().toISOString(),
    durationSeconds: params.durationSeconds || 0,
  };
}

export async function evaluateAnswerWithGemini(
  params: AnswerEvaluationParams
): Promise<AIAnswerEvaluation> {
  const isBehavioral =
    params.category?.toLowerCase() === "behavioral" ||
    params.questionType?.toLowerCase() === "behavioral";

  // Explicitly handle skipped or empty answers without calling Gemini API
  if (params.isSkipped || !params.candidateAnswer || !params.candidateAnswer.trim()) {
    return evaluateAnswerWithGroundedHeuristics({ ...params, isSkipped: true });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return evaluateAnswerWithGroundedHeuristics(params);
  }

  const blueprint = getRoleBlueprint(params.role || "Software Engineer");
  const expectedPoints = params.expectedKeyPoints && params.expectedKeyPoints.length > 0
    ? params.expectedKeyPoints
    : ["Technical correctness", "Depth of understanding", "Practical application"];

  try {
    const prompt = `
You are an expert technical interview evaluator at a top-tier technology company.
Evaluate the candidate's actual response to the interview question below with rigorous, role-calibrated standards.

CONTEXT:
- Target Job Role: ${blueprint.role}
- Seniority Level: ${params.seniority || "Mid-Level / Senior"}
- Question Category: ${params.category || "Technical"}
- Primary Role Competencies: ${blueprint.competencies.join(", ")}

INTERVIEW QUESTION:
"${params.questionText}"

EXPECTED CRITERIA & KEY POINTS:
${expectedPoints.map((p) => `- ${p}`).join("\n")}

CANDIDATE ACTUAL ANSWER TRANSCRIPT:
"""
${params.candidateAnswer.slice(0, 4500)}
"""

${params.resumeContext ? `CANDIDATE RESUME CONTEXT:\n"""\n${params.resumeContext.slice(0, 1000)}\n"""` : ""}

EVALUATION INSTRUCTIONS:
1. Ground your evaluation strictly on the candidate's actual answer text. Never invent quotes or claim concepts were covered if they were not mentioned.
2. Relevance Check: If the candidate answered something completely off-topic or irrelevant, give technicalScore <= 15 and relevanceScore <= 15.
3. 100-Point Scoring Rubric (calibrated to ${blueprint.role} at ${params.seniority || "Mid-Level"}):
   ${
     isBehavioral
       ? `For Behavioral questions, evaluate STAR components (Situation: 25 pts, Task: 20 pts, Action: 35 pts, Result: 20 pts) instead of forcing a technical rubric. Map them proportionally to the 0-100 rubric fields.`
       : `- technicalCorrectness (0 - 40 pts): Technical accuracy, absence of errors, correct terminology.
   - depthOfUnderstanding (0 - 25 pts): Explaining underlying mechanisms, trade-offs, edge cases.
   - practicalApplication (0 - 20 pts): Concrete implementation details, real examples, production awareness.
   - clarityAndRelevance (0 - 15 pts): Directness, structure, and focus on the actual question.`
   }
   - score: Total sum (0 - 100). Never award marks for concepts the candidate did not demonstrate.
   - technicalScore (0 - 100), depthScore (0 - 100), communicationScore (0 - 100), problemSolvingScore (0 - 100), relevanceScore (0 - 100).
4. STAR Evaluation:
   - If Question Category is "Behavioral" (applicable = true), evaluate Situation, Task, Action, and Result.
   - If Question Category is "Technical" or "System Design", set starEvaluation.applicable = false, and DO NOT penalize the candidate for omitting STAR.
5. Provide:
   - keyPointsCovered: Array of specific points the candidate actually answered correctly.
   - keyPointsMissed: Array of expected concepts the candidate omitted.
   - missingConcepts: 1-3 specific technical concepts the candidate missed.
   - incorrectStatements: Array of any factually incorrect or misleading claims in the transcript (empty array if none).
   - transcriptEvidence: Direct short quote or factual summary from the candidate's actual transcript justifying the score.
   - feedback: Objective, constructive 2-3 sentence evaluation grounded in the transcript.
   - improvementTip: 1 actionable tip for improving this specific answer.
   - strongerAnswerExample: MUST start with "Example Strong Answer: " providing a high-quality model response.
   - recommendedTopics: 2 specific topics to prepare.

Respond ONLY with valid JSON matching this schema:
{
  "score": <number 0-100>,
  "rubricBreakdown": {
    "technicalCorrectness": <number 0-40>,
    "depthOfUnderstanding": <number 0-25>,
    "practicalApplication": <number 0-20>,
    "clarityAndRelevance": <number 0-15>
  },
  "technicalScore": <number 0-100>,
  "communicationScore": <number 0-100>,
  "problemSolvingScore": <number 0-100>,
  "relevanceScore": <number 0-100>,
  "depthScore": <number 0-100>,
  "keyPointsCovered": ["<point>"],
  "keyPointsMissed": ["<point>"],
  "missingConcepts": ["<concept>"],
  "incorrectStatements": ["<incorrect claim if any>"],
  "transcriptEvidence": "<evidence from actual transcript>",
  "starEvaluation": {
    "applicable": ${isBehavioral},
    "situation": <boolean>,
    "task": <boolean>,
    "action": <boolean>,
    "result": <boolean>
  },
  "feedback": "<objective feedback>",
  "improvementTip": "<actionable tip>",
  "strongerAnswerExample": "Example Strong Answer: <concrete model answer>",
  "recommendedTopics": ["<topic1>", "<topic2>"],
  "roleCalibrationNotes": "<calibrated note>"
}
`;

    const jsonText = await generateGeminiJsonWithRetry(ai, prompt, 2) || "{}";
    const parsed = JSON.parse(jsonText);

    const clamp = (val: unknown, def: number, max = 100) => {
      const num = typeof val === "number" && !Number.isNaN(val) ? Math.round(val) : def;
      return Math.min(max, Math.max(0, num));
    };

    const rb = parsed.rubricBreakdown || {};
    const rubricBreakdown = {
      technicalCorrectness: clamp(rb.technicalCorrectness, 0, 40),
      depthOfUnderstanding: clamp(rb.depthOfUnderstanding, 0, 25),
      practicalApplication: clamp(rb.practicalApplication, 0, 20),
      clarityAndRelevance: clamp(rb.clarityAndRelevance, 0, 15),
    };
    const rubricSum =
      rubricBreakdown.technicalCorrectness +
      rubricBreakdown.depthOfUnderstanding +
      rubricBreakdown.practicalApplication +
      rubricBreakdown.clarityAndRelevance;

    const finalScore = typeof parsed.score === "number" ? clamp(parsed.score, 0) : rubricSum;

    return {
      questionId: params.questionId,
      questionText: params.questionText,
      candidateAnswer: params.candidateAnswer,
      category: params.category || (isBehavioral ? "Behavioral" : "Technical"),
      questionType: params.questionType,
      isSkipped: false,
      score: finalScore,
      rubricBreakdown,
      technicalScore: clamp(parsed.technicalScore, finalScore),
      communicationScore: clamp(parsed.communicationScore, finalScore),
      problemSolvingScore: clamp(parsed.problemSolvingScore, finalScore),
      conceptualScore: clamp(parsed.depthScore, finalScore),
      confidenceScore: clamp(parsed.communicationScore, finalScore),
      relevanceScore: clamp(parsed.relevanceScore, finalScore),
      depthScore: clamp(parsed.depthScore, finalScore),
      keyPointsCovered: Array.isArray(parsed.keyPointsCovered) ? parsed.keyPointsCovered : [],
      keyPointsMissed: Array.isArray(parsed.keyPointsMissed) ? parsed.keyPointsMissed : [],
      missingConcepts: Array.isArray(parsed.missingConcepts) ? parsed.missingConcepts : [],
      incorrectStatements: Array.isArray(parsed.incorrectStatements) ? parsed.incorrectStatements : [],
      transcriptEvidence: typeof parsed.transcriptEvidence === "string" ? parsed.transcriptEvidence : params.candidateAnswer.slice(0, 180),
      starEvaluation: {
        applicable: Boolean(parsed.starEvaluation?.applicable ?? isBehavioral),
        situation: Boolean(parsed.starEvaluation?.situation),
        task: Boolean(parsed.starEvaluation?.task),
        action: Boolean(parsed.starEvaluation?.action),
        result: Boolean(parsed.starEvaluation?.result),
      },
      feedback: parsed.feedback || "Answer addressed key prompt requirements.",
      improvementTip: parsed.improvementTip || "Detail specific trade-offs and quantifiable project outcomes.",
      strongerAnswerExample: parsed.strongerAnswerExample || `Example Strong Answer: To address "${params.questionText}", highlight core mechanisms, trade-offs, and edge cases.`,
      recommendedTopics: Array.isArray(parsed.recommendedTopics) ? parsed.recommendedTopics : [`${blueprint.role} Best Practices`],
      strengths: Array.isArray(parsed.keyPointsCovered) ? parsed.keyPointsCovered.slice(0, 2) : [],
      improvements: Array.isArray(parsed.keyPointsMissed) ? parsed.keyPointsMissed.slice(0, 2) : [],
      roleCalibrationNotes: parsed.roleCalibrationNotes || `Calibrated for ${blueprint.role}.`,
      isAiGenerated: true,
      source: "gemini",
      submittedAt: new Date().toISOString(),
      durationSeconds: params.durationSeconds || 0,
    };
  } catch (error) {
    console.error("Gemini evaluateAnswer error, invoking grounded heuristic fallback:", error);
    return evaluateAnswerWithGroundedHeuristics(params);
  }
}

/**
 * Aggregates individual question evaluations, speech telemetry, and gaze metrics
 * into a complete, validated SessionResultReport.
 * Strictly prevents score fabrication for skipped questions.
 */
export function generateOverallInterviewReport(params: {
  sessionId?: string;
  userId?: string;
  role: string;
  targetSeniority?: string;
  difficulty?: string;
  durationSeconds?: number;
  questions: AIQuestion[];
  evaluations: AIAnswerEvaluation[];
  questionAnalytics?: QuestionSessionAnalytics[];
  speechMetrics?: SpeechMetrics[];
  gazeMetrics?: GazeMetrics[];
  candidateResumeText?: string;
  profileAnalysis?: CandidateProfileAnalysis | null;
}): SessionResultReport {
  const totalQuestions = params.questions.length;
  const evalList = params.evaluations || [];

  // Match questions with evaluations to detect skipped ones
  const finalEvaluations: AIAnswerEvaluation[] = params.questions.map((q) => {
    const existing = evalList.find((e) => e.questionId === q.id);
    if (existing) return existing;

    // Unanswered question is marked as skipped with 0 score
    return evaluateAnswerWithGroundedHeuristics({
      questionId: q.id,
      questionText: q.question,
      candidateAnswer: "",
      category: q.category,
      questionType: q.questionType,
      expectedKeyPoints: q.expectedKeyPoints,
      role: params.role,
      seniority: params.targetSeniority,
      isSkipped: true,
    });
  });

  const skippedCount = finalEvaluations.filter((e) => e.isSkipped || e.score === 0).length;
  const answeredEvals = finalEvaluations.filter((e) => !e.isSkipped && e.score > 0);
  const answeredCount = totalQuestions - skippedCount;

  // Compute scores using documented formulas
  let technicalScore = 0;
  let communicationScore = 0;
  let problemSolvingScore = 0;
  let behavioralScore = 0;
  let technicalPerformanceOnAnswered = 0;
  const completionPercentage = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  let techKnowledgeRating: number | null = null;
  let problemSolvingRating: number | null = null;
  let communicationRating: number | null = null;
  let practicalExperienceRating: number | null = null;

  if (answeredCount > 0 && answeredEvals.length > 0) {
    // Technical Performance = Sum of earned points across answered questions / Sum of available points across answered questions * 100
    const sumEarnedOnAnswered = answeredEvals.reduce((acc, e) => acc + Math.min(100, Math.max(0, e.score || 0)), 0);
    const availablePoints = answeredEvals.length * 100;
    technicalPerformanceOnAnswered = Math.min(100, Math.max(0, Math.round((sumEarnedOnAnswered / availablePoints) * 100)));

    const techEvals = answeredEvals.filter((e) => e.category?.toLowerCase() !== "behavioral");
    if (techEvals.length > 0) {
      techKnowledgeRating = Math.round(
        techEvals.reduce((acc, e) => acc + (e.technicalScore || 0), 0) / techEvals.length
      );
    }

    problemSolvingRating = Math.round(
      answeredEvals.reduce((acc, e) => acc + (e.problemSolvingScore || e.technicalScore || 0), 0) / answeredEvals.length
    );

    communicationRating = Math.round(
      answeredEvals.reduce((acc, e) => acc + (e.communicationScore || 0), 0) / answeredEvals.length
    );

    practicalExperienceRating = Math.round(
      answeredEvals.reduce(
        (acc, e) =>
          acc +
          (e.rubricBreakdown?.practicalApplication !== undefined
            ? Math.min(100, e.rubricBreakdown.practicalApplication * 5)
            : e.technicalScore || 0),
        0
      ) / answeredEvals.length
    );

    technicalScore = techKnowledgeRating ?? technicalPerformanceOnAnswered;
    communicationScore = communicationRating;
    problemSolvingScore = problemSolvingRating;

    const behavioralEvals = answeredEvals.filter((e) => e.starEvaluation?.applicable);
    behavioralScore =
      behavioralEvals.length > 0
        ? Math.round(behavioralEvals.reduce((acc, e) => acc + (e.communicationScore || 0), 0) / behavioralEvals.length)
        : communicationScore;
  }

  // Overall Readiness = 80% Technical Performance + 20% Interview Completion
  const overallReadinessScore =
    answeredCount > 0
      ? Math.min(100, Math.max(0, Math.round(technicalPerformanceOnAnswered * 0.8 + completionPercentage * 0.2)))
      : 0;
  const overallScore = overallReadinessScore;
  const calculationFormula =
    answeredCount > 0
      ? `(${technicalPerformanceOnAnswered}% × 0.80) + (${completionPercentage}% × 0.20) = ${overallReadinessScore}%`
      : "0% (No questions answered)";

  // Aggregate Strengths & Improvement Areas from actual evaluations
  const strengthsSet = new Set<string>();
  const improvementsSet = new Set<string>();

  finalEvaluations.forEach((e) => {
    if (!e.isSkipped && e.score >= 65) {
      (e.strengths || []).forEach((s) => strengthsSet.add(s));
      (e.keyPointsCovered || []).forEach((k) => strengthsSet.add(`Demonstrated knowledge of ${k}`));
    }
    if (e.isSkipped) {
      improvementsSet.add(`Attempt and provide structured answers for skipped question: "${e.questionText.slice(0, 50)}..."`);
    } else {
      (e.improvements || []).forEach((i) => improvementsSet.add(i));
      (e.keyPointsMissed || []).forEach((m) => improvementsSet.add(`Strengthen depth in ${m}`));
    }
  });

  const finalStrengths = Array.from(strengthsSet).slice(0, 5);
  const finalImprovements = Array.from(improvementsSet).slice(0, 5);

  // Generate Prioritized Learning Plan
  const learningPlanMap = new Map<string, { topic: string; priority: "High" | "Medium" | "Low"; reason: string }>();

  finalEvaluations.forEach((e) => {
    const priority = e.isSkipped || e.score < 55 ? "High" : e.score < 75 ? "Medium" : "Low";
    const missed = e.missingConcepts || e.keyPointsMissed || [];
    missed.forEach((concept) => {
      if (!learningPlanMap.has(concept)) {
        learningPlanMap.set(concept, {
          topic: concept,
          priority,
          reason: e.isSkipped
            ? "Question was skipped during interview."
            : `Missed or incomplete in answer to question regarding ${e.questionText.slice(0, 40)}...`,
        });
      }
    });

    (e.recommendedTopics || []).forEach((topic) => {
      if (!learningPlanMap.has(topic)) {
        learningPlanMap.set(topic, {
          topic,
          priority: e.score < 70 ? "High" : "Medium",
          reason: `Key preparation area identified for ${params.role}.`,
        });
      }
    });
  });

  const learningPlan = Array.from(learningPlanMap.values()).slice(0, 6);

  // Resume-to-Interview Consistency Notes
  const consistencyNotes: string[] = [];
  if (params.candidateResumeText) {
    const resumeTextLower = params.candidateResumeText.toLowerCase();
    finalEvaluations.forEach((e) => {
      if (e.isSkipped) {
        consistencyNotes.push(`Skipped question on "${e.questionText.slice(0, 40)}...", leaving relevant candidate background unverified.`);
      } else if (e.score >= 80) {
        const found = COMMON_SKILLS.find((s) => resumeTextLower.includes(s.toLowerCase()) && e.candidateAnswer.toLowerCase().includes(s.toLowerCase()));
        if (found) {
          consistencyNotes.push(`Demonstrated hands-on proficiency in ${found}, validating experience claimed on resume.`);
        }
      }
    });
  }

  // Telemetry Summaries (Strictly separated from technical accuracy)
  const allSpeech = params.speechMetrics || [];
  const validPace = allSpeech.filter((m) => m.speakingRateWpm !== null);
  const averageWpm = validPace.length > 0
    ? Math.round(validPace.reduce((a, b) => a + (b.speakingRateWpm || 0), 0) / validPace.length)
    : null;
  const totalFillerWords = allSpeech.reduce((a, b) => a + b.fillerWordCount, 0);
  const totalPauseCount = allSpeech.reduce((a, b) => a + b.pauseCount, 0);
  const fillerFrequencies: Record<string, number> = {};
  allSpeech.forEach((m) => {
    Object.entries(m.fillerWords || {}).forEach(([word, count]) => {
      fillerFrequencies[word] = (fillerFrequencies[word] || 0) + count;
    });
  });

  const allGaze = params.gazeMetrics || [];
  const validGaze = allGaze.filter((g) => g.screenDirectedPct !== null);
  const overallScreenDirectedPct = validGaze.length > 0
    ? Math.round(validGaze.reduce((a, b) => a + (b.screenDirectedPct || 0), 0) / validGaze.length)
    : null;
  const validTrackingSeconds = Math.round(allGaze.reduce((a, b) => a + b.validTrackingSec, 0) * 10) / 10;
  const totalInterviewSeconds = Math.round(allGaze.reduce((a, b) => a + b.totalObservedSec, 0) * 10) / 10;

  const isAllFallback = finalEvaluations.every((e) => e.source === "fallback");
  const isAnyFallback = finalEvaluations.some((e) => e.source === "fallback");

  return {
    schemaVersion: 3,
    sessionId: params.sessionId || `session_${Date.now()}`,
    userId: params.userId,
    role: params.role,
    targetSeniority: params.targetSeniority || "Mid-Level",
    difficulty: params.difficulty || "Intermediate",
    date: new Date().toISOString(),
    durationSeconds: params.durationSeconds || totalInterviewSeconds || 0,
    questionsAnsweredCount: answeredCount,
    questionsSkippedCount: skippedCount,
    totalQuestionsCount: totalQuestions,
    technicalPerformanceOnAnswered,
    completionPercentage,
    overallReadinessScore,
    calculationFormula,
    categoryRatings: {
      technicalKnowledge: techKnowledgeRating,
      problemSolving: problemSolvingRating,
      communication: communicationRating,
      practicalExperience: practicalExperienceRating,
      interviewCompletion: completionPercentage,
      overallReadiness: overallReadinessScore,
    },
    overallScore,
    technicalScore,
    communicationScore,
    problemSolvingScore,
    confidenceScore: communicationScore,
    breakdown: {
      technical: technicalScore,
      communication: communicationScore,
      problemSolving: problemSolvingScore,
      behavioral: behavioralScore,
    },
    strengths: finalStrengths.length > 0 ? finalStrengths : ["Attempted interview session"],
    areasForImprovement: finalImprovements.length > 0 ? finalImprovements : ["Continue practicing mock questions"],
    evaluations: finalEvaluations,
    questionEvaluations: finalEvaluations,
    questionAnalytics: params.questionAnalytics || [],
    learningPlan,
    resumeConsistencyNotes: Array.from(new Set(consistencyNotes)).slice(0, 4),
    speechSummary: {
      averageWpm,
      totalFillerWords,
      totalPauseCount,
      fillerWordsFrequency: fillerFrequencies,
      audioMeasurementQuality: allSpeech.some((m) => m.audioQuality === "optimal")
        ? "Optimal Audio Telemetry"
        : "Standard Audio Recording",
    },
    gazeSummary: {
      overallScreenDirectedPct,
      validTrackingSeconds,
      totalInterviewSeconds,
      trackingQuality: allGaze.some((g) => g.trackingQuality === "optimal")
        ? "Optimal Face Mesh Telemetry"
        : "Standard Telemetry",
      observationsSummary: (overallScreenDirectedPct ?? 0) >= 70
        ? "Maintained consistent screen focus during interview questions."
        : "Intermittent eye-contact fluctuation during conceptual formulation.",
    },
    evaluationStatus: isAllFallback ? "fallback" : isAnyFallback ? "partial" : "completed",
    completedAt: new Date().toISOString(),
  };
}
