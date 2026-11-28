import test from "node:test";
import assert from "node:assert/strict";
import {
  generatePersonalizedQuestionsWithGemini,
  evaluateAnswerWithGemini,
  evaluateAnswerWithGroundedHeuristics,
  generateOverallInterviewReport,
} from "../src/lib/gemini-service.js";
import {
  extractStructuredResumeData,
  countWords,
  normalizeDocumentText,
} from "../src/lib/document-processing.js";
import {
  saveSessionResult,
  loadSavedSessionResult,
  appendSessionToHistory,
  loadSessionHistory,
} from "../src/lib/storage-service.js";

// Multi-competency candidate resume fixture
const SAMPLE_CANDIDATE_RESUME = `
Sarah Connor
Staff Software Engineer | sarah@example.com | github.com/sarahconnor | (555) 019-2831

PROFESSIONAL SUMMARY:
Staff engineer with 7+ years of experience specializing in high-throughput distributed architectures, React web applications, and large-scale cloud infrastructure.

WORK EXPERIENCE:
Staff Software Engineer at Acme Corp (2021 - Present)
- Architected enterprise React 19 dashboards with Next.js App Router, TypeScript, and Tailwind CSS serving 1.2M monthly active users.
- Designed distributed Go and Node.js microservices processing 40,000 req/sec backed by PostgreSQL and Redis.
- Managed AWS EKS Kubernetes clusters with Terraform IaC, reducing deployment latency by 65%.
- Implemented real-time Kafka event streams and ClickHouse analytical pipelines for user retention cohort analytics.

TECHNICAL SKILLS:
- Languages: TypeScript, JavaScript, Go, Python, SQL
- Frontend: React, Next.js, Redux Toolkit, Webpack, Tailwind CSS, DOM Performance
- Backend & Cloud: Node.js, Express, PostgreSQL, Redis, Kafka, Docker, Kubernetes, AWS, Terraform
- Architecture: Microservices, Distributed Systems, Event-Driven Architecture, REST, gRPC

EDUCATION:
B.S. in Computer Science, University of California, Berkeley (2017)
`;

// ==================== PHASE 4: SCENARIO 1 — FRONTEND DEVELOPER LIFECYCLE ====================

test("Scenario 1.1: Resume text extraction and structured parsing extracts skills and projects accurately", () => {
  const normalized = normalizeDocumentText(SAMPLE_CANDIDATE_RESUME);
  const wordCount = countWords(normalized);
  assert.ok(wordCount > 50, "Word count should exceed 50");

  const structured = extractStructuredResumeData(normalized);
  assert.equal(structured.candidateName, "Sarah Connor");
  assert.equal(structured.contactInfo.email, "sarah@example.com");

  // Verify skills extraction
  const lowerSkills = (structured.technicalSkills || structured.skills || []).map((s) => s.toLowerCase());
  assert.ok(lowerSkills.includes("react"), "Should extract React");
  assert.ok(lowerSkills.includes("typescript"), "Should extract TypeScript");
  assert.ok(lowerSkills.includes("next.js"), "Should extract Next.js");

  // Verify work experience
  assert.ok(structured.workExperience.length > 0);
  assert.ok(structured.workExperience[0].role.includes("Staff Software Engineer"));
});

test("Scenario 1.2: Frontend Developer role generates role-calibrated questions grounded in resume", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const questions = await generatePersonalizedQuestionsWithGemini({
      role: "Frontend Developer",
      difficulty: "Advanced",
      seniorityLevel: "Senior",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    assert.ok(questions.length >= 5);
    const allQuestions = questions.map((q) => q.question.toLowerCase()).join(" ");

    // Must test frontend concepts
    assert.ok(
      allQuestions.includes("react") ||
      allQuestions.includes("rendering") ||
      allQuestions.includes("component") ||
      allQuestions.includes("state") ||
      allQuestions.includes("inp"),
      "Questions must assess frontend engineering"
    );

    // Must not be contaminated with backend database indexing questions
    assert.ok(
      !allQuestions.includes("b-tree database indexing") && !allQuestions.includes("acid transactions"),
      "Frontend question set must not ask backend DB engine questions"
    );
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("Scenario 1.3: Evaluating strong technical Frontend answer awards high technical score without fabricating numbers", async () => {
  const evaluation = await evaluateAnswerWithGemini({
    questionId: "q_fe_1",
    questionText: "How do you optimize React component re-rendering and measure client-side performance?",
    category: "Technical",
    questionType: "practical",
    expectedKeyPoints: [
      "React.memo and useMemo / useCallback appropriately",
      "Component composition to push state down",
      "React DevTools Profiler flamegraphs",
      "Core Web Vitals like INP and LCP",
    ],
    candidateAnswer: `To optimize React rendering, I first profile with the React DevTools Profiler to identify committed renders and costly commit phases. 
Instead of prematurely wrapping everything in useMemo, I leverage component composition by pushing state down into leaf nodes or lifting content up so unchanged children pass as props. 
When props are complex objects, React.memo with custom comparison functions or useMemo prevents unnecessary child re-renders. 
Finally, I monitor real-user performance using web-vitals tracking Interaction to Next Paint (INP) to ensure long tasks don't block the browser main thread.`,
    role: "Frontend Developer",
    seniority: "Senior",
  });

  assert.ok(evaluation.technicalScore >= 80, `Expected technicalScore >= 80, got ${evaluation.technicalScore}`);
  assert.ok(evaluation.score >= 78, `Expected score >= 78, got ${evaluation.score}`);
  assert.equal(evaluation.isSkipped, false);
  assert.ok(evaluation.keyPointsCovered.length > 0);
  assert.ok(evaluation.strongerAnswerExample.startsWith("Example Strong Answer:"));
  assert.equal(evaluation.starEvaluation.applicable, false, "Technical question should not require STAR format");
});

// ==================== PHASE 4: SCENARIO 2 — BACKEND DEVELOPER DIFFERENTIATION ====================

test("Scenario 2.1: Backend Developer receives materially different questions from exact same resume", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const backendQuestions = await generatePersonalizedQuestionsWithGemini({
      role: "Backend Developer",
      difficulty: "Advanced",
      seniorityLevel: "Senior",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    const backendText = backendQuestions.map((q) => q.question.toLowerCase()).join(" ");

    assert.ok(
      backendText.includes("database") ||
      backendText.includes("concurrency") ||
      backendText.includes("caching") ||
      backendText.includes("throughput") ||
      backendText.includes("index") ||
      backendText.includes("api"),
      "Backend questions must target backend competencies"
    );

    // Backend set must not ask about DOM / CSS / React rendering
    assert.ok(
      !backendText.includes("css layout") && !backendText.includes("virtual dom"),
      "Backend set must not be biased towards frontend DOM"
    );
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

// ==================== PHASE 4: SCENARIO 3 — SCANNED PDF OCR RECOVERY ====================

test("Scenario 3.1: OCR text extraction feeds into profile and question generation", async () => {
  // Simulating text recovered from local OCR run
  const ocrExtractedText = `
ALEXANDER VANCE
alex.vance@example.com | 555-829-1029
DevOps and Cloud Engineer with 4 years experience in Docker, Kubernetes, AWS, Terraform, and CI/CD.
ACME INFRASTRUCTURE (2022 - 2024):
DevOps Engineer: Automated CI/CD pipelines in GitLab CI. Maintained multi-tenant Kubernetes clusters.
SKILLS: Docker, Kubernetes, AWS, Terraform, Linux, Prometheus, Grafana
  `;

  const structured = extractStructuredResumeData(ocrExtractedText);
  assert.equal(structured.candidateName, "ALEXANDER VANCE");
  assert.equal(structured.contactInfo.email, "alex.vance@example.com");
  const allSkills = [...(structured.technicalSkills || []), ...(structured.toolsAndTechnologies || []), ...(structured.skills || [])];
  assert.ok(allSkills.some((s) => s.toLowerCase().includes("kubernetes")));
  assert.ok(allSkills.some((s) => s.toLowerCase().includes("docker")));

  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const devopsQuestions = await generatePersonalizedQuestionsWithGemini({
      role: "DevOps Engineer",
      difficulty: "Intermediate",
      candidateResumeText: ocrExtractedText,
    });

    const qText = devopsQuestions.map((q) => q.question.toLowerCase()).join(" ");
    assert.ok(
      qText.includes("kubernetes") ||
      qText.includes("docker") ||
      qText.includes("ci/cd") ||
      qText.includes("container") ||
      qText.includes("deployment"),
      "Questions must address DevOps and container orchestration from OCR text"
    );
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

// ==================== PHASE 4: SCENARIO 4 — INCOMPLETE / SKIPPED INTERVIEW ====================

test("Scenario 4.1: Skipped question is strictly evaluated with 0 score without fabrication", async () => {
  const skippedEval = await evaluateAnswerWithGemini({
    questionId: "q_skip_1",
    questionText: "Explain how database indexing works and the trade-offs of B-Tree vs Hash indexes.",
    candidateAnswer: "",
    isSkipped: true,
    expectedKeyPoints: ["B-Tree range queries", "Hash index O(1) lookups", "Write amplification overhead"],
    role: "Backend Developer",
  });

  assert.equal(skippedEval.isSkipped, true);
  assert.equal(skippedEval.score, 0);
  assert.equal(skippedEval.technicalScore, 0);
  assert.equal(skippedEval.communicationScore, 0);
  assert.equal(skippedEval.keyPointsCovered.length, 0);
  assert.ok(skippedEval.feedback.toLowerCase().includes("skipped"));
  assert.ok(skippedEval.strongerAnswerExample.startsWith("Example Strong Answer:"));
});

test("Scenario 4.2: Final report accurately incorporates skipped questions and lowers overall score proportionally", () => {
  const questions = [
    {
      id: "q1",
      number: 1,
      question: "Explain React 19 server actions.",
      category: "Technical",
      difficulty: "Advanced",
      competency: "Frontend Architecture",
      relevanceReason: "",
      evidence: "",
      expectedKeyPoints: ["Server execution", "Form integration", "Progressive enhancement"],
      suggestedFollowUps: [],
    },
    {
      id: "q2",
      number: 2,
      question: "How do you handle race conditions in async UI state?",
      category: "Technical",
      difficulty: "Advanced",
      competency: "State Management",
      relevanceReason: "",
      evidence: "",
      expectedKeyPoints: ["AbortController", "Cancellation tokens", "Stale closures"],
      suggestedFollowUps: [],
    },
  ];

  // Question 1 answered strongly (85), Question 2 skipped (0)
  const evaluations = [
    {
      questionId: "q1",
      questionText: questions[0].question,
      candidateAnswer: "I use server actions to execute secure data mutations directly on the server without manual REST endpoint boilerplate.",
      category: "Technical",
      isSkipped: false,
      score: 85,
      technicalScore: 85,
      communicationScore: 80,
      problemSolvingScore: 85,
      confidenceScore: 80,
      keyPointsCovered: ["Server execution"],
      keyPointsMissed: ["AbortController"],
      missingConcepts: ["Progressive enhancement"],
      starEvaluation: { situation: false, task: false, action: false, result: false, applicable: false },
      feedback: "Good answer.",
      improvementTip: "Expand on progressive enhancement.",
      strongerAnswerExample: "Example Strong Answer: ...",
      recommendedTopics: ["React Server Actions"],
      isAiGenerated: false,
      source: "fallback",
    },
    {
      questionId: "q2",
      questionText: questions[1].question,
      candidateAnswer: "",
      category: "Technical",
      isSkipped: true,
      score: 0,
      technicalScore: 0,
      communicationScore: 0,
      problemSolvingScore: 0,
      confidenceScore: 0,
      keyPointsCovered: [],
      keyPointsMissed: ["AbortController", "Cancellation tokens"],
      missingConcepts: ["AbortController"],
      starEvaluation: { situation: false, task: false, action: false, result: false, applicable: false },
      feedback: "Question skipped.",
      improvementTip: "Attempt question.",
      strongerAnswerExample: "Example Strong Answer: ...",
      recommendedTopics: ["State Management"],
      isAiGenerated: false,
      source: "fallback",
    },
  ];

  const report = generateOverallInterviewReport({
    role: "Frontend Developer",
    targetSeniority: "Senior",
    difficulty: "Advanced",
    questions,
    evaluations,
    candidateResumeText: SAMPLE_CANDIDATE_RESUME,
  });

  // Must reflect 1 answered and 1 skipped
  assert.equal(report.questionsAnsweredCount, 1);
  assert.equal(report.questionsSkippedCount, 1);
  assert.equal(report.totalQuestionsCount, 2);

  // Overall readiness must follow 80% technical performance + 20% completion: (85 * 0.80) + (50 * 0.20) = 78
  assert.equal(report.technicalPerformanceOnAnswered, 85);
  assert.equal(report.completionPercentage, 50);
  assert.equal(report.overallReadinessScore, 78);
  assert.equal(report.overallScore, 78);
  assert.ok(report.overallReadinessScore < report.technicalPerformanceOnAnswered, "Skipped question must lower overall readiness below answered performance");

  // Learning plan must include skipped topic as High priority
  const hasSkippedInPlan = report.learningPlan.some(
    (item) => item.priority === "High" && item.topic.includes("AbortController")
  );
  assert.ok(hasSkippedInPlan, "Learning plan must prioritize concepts missed in skipped questions as High priority");
});

// ==================== PHASE 4: SCENARIO 5 — AI FAILURE & FALLBACK ====================

test("Scenario 5.1: Missing Gemini API key produces role-calibrated fallback evaluation with clear provenance", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const evalResult = await evaluateAnswerWithGemini({
      questionId: "q_fb_1",
      questionText: "Explain how you design a scalable microservices architecture.",
      candidateAnswer: "I split monoliths into domain bounded contexts, use asynchronous event queues like Kafka for loose coupling, and implement circuit breakers to prevent cascade failures.",
      category: "System Design",
      expectedKeyPoints: ["Domain-driven design", "Event-driven asynchronous messaging", "Fault isolation & circuit breakers"],
      role: "Backend Developer",
      seniority: "Senior",
    });

    assert.equal(evalResult.isAiGenerated, false);
    assert.equal(evalResult.source, "fallback");
    assert.ok(evalResult.score >= 65, `Expected score >= 65, got ${evalResult.score}`);
    assert.ok(evalResult.strongerAnswerExample.startsWith("Example Strong Answer:"));
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

// ==================== PHASE 4: STAR EVALUATION BEHAVIORAL VS TECHNICAL ====================

test("Scenario 6.1: Behavioral question validates Situation, Task, Action, Result", () => {
  const behavioralEval = evaluateAnswerWithGroundedHeuristics({
    questionId: "q_behav_1",
    questionText: "Tell me about a time you handled a severe production outage under high pressure.",
    candidateAnswer: `At my previous company, our payment gateway went down during Black Friday resulting in a 40% transaction drop. 
My task as lead on-call was to restore payment throughput within 15 minutes. 
I built an immediate circuit-breaker fallback to our secondary payment provider and redirected gateway traffic using dynamic feature flags. 
This action restored 98% of payments within 8 minutes and saved an estimated $350,000 in lost revenue.`,
    category: "Behavioral",
    questionType: "behavioral",
    expectedKeyPoints: ["Clear context (Situation)", "Objective (Task)", "Specific steps taken (Action)", "Measurable outcome (Result)"],
  });

  assert.equal(behavioralEval.starEvaluation.applicable, true);
  assert.equal(behavioralEval.starEvaluation.situation, true);
  assert.equal(behavioralEval.starEvaluation.task, true);
  assert.equal(behavioralEval.starEvaluation.action, true);
  assert.equal(behavioralEval.starEvaluation.result, true);
  assert.ok(behavioralEval.score >= 80, `Expected score >= 80 for complete STAR answer, got ${behavioralEval.score}`);
});

test("Scenario 6.2: Technical question does NOT penalize omitting STAR format", () => {
  const techEval = evaluateAnswerWithGroundedHeuristics({
    questionId: "q_tech_1",
    questionText: "Explain how React reconciliation and the fiber tree work.",
    candidateAnswer: "React Fiber uses a linked list data structure to split rendering into incremental units of work. It can pause, abort, or reuse work during the render phase before committing DOM changes in the commit phase.",
    category: "Technical",
    questionType: "conceptual",
    expectedKeyPoints: ["Incremental units of work", "Render phase vs commit phase", "Fiber tree linked list structure"],
  });

  assert.equal(techEval.starEvaluation.applicable, false, "STAR should not be applicable for conceptual technical answers");
  assert.ok(techEval.technicalScore >= 75, "Technical score should be high based on conceptual accuracy");
});

// ==================== PHASE 4: IRRELEVANT & OFF-TOPIC ANSWER HANDLING ====================

test("Scenario 7.1: Completely off-topic answer receives severe relevance and technical penalty", () => {
  const irrelevantEval = evaluateAnswerWithGroundedHeuristics({
    questionId: "q_irr_1",
    questionText: "How do you optimize SQL query execution plans using composite indexes?",
    candidateAnswer: "I really enjoy baking sourdough bread every Sunday morning. The fermentation takes about twenty-four hours and the crust turns out golden brown.",
    category: "Technical",
    expectedKeyPoints: ["Index column order matching query WHERE clause", "Index scan vs sequential scan", "Covering indexes avoiding heap lookups"],
    role: "Backend Developer",
  });

  assert.ok(irrelevantEval.technicalScore <= 15, `Technical score must be <= 15 for off-topic answer, got ${irrelevantEval.technicalScore}`);
  assert.ok(irrelevantEval.relevanceScore <= 15, `Relevance score must be <= 15, got ${irrelevantEval.relevanceScore}`);
  assert.ok(irrelevantEval.score <= 20, `Overall score must be <= 20, got ${irrelevantEval.score}`);
  assert.ok(irrelevantEval.feedback.toLowerCase().includes("unrelated") || irrelevantEval.feedback.toLowerCase().includes("did not address"));
});

// ==================== PHASE 4: SPEECH & NON-VERBAL TELEMETRY ISOLATION ====================

test("Scenario 8.1: Speaking pace and filler words are tracked separately without corrupting technical accuracy", () => {
  const questions = [
    {
      id: "q1",
      number: 1,
      question: "Explain the CAP theorem in distributed systems.",
      category: "Technical",
      difficulty: "Advanced",
      competency: "Distributed Systems",
      relevanceReason: "",
      evidence: "",
      expectedKeyPoints: ["Consistency, Availability, Partition tolerance trade-off"],
      suggestedFollowUps: [],
    },
  ];

  const evaluations = [
    {
      questionId: "q1",
      questionText: questions[0].question,
      candidateAnswer: "The CAP theorem states that in the event of a network partition, a distributed system must choose between consistency or availability.",
      category: "Technical",
      isSkipped: false,
      score: 90,
      technicalScore: 92,
      communicationScore: 85,
      problemSolvingScore: 90,
      confidenceScore: 85,
      keyPointsCovered: ["Consistency, Availability, Partition tolerance trade-off"],
      keyPointsMissed: [],
      starEvaluation: { situation: false, task: false, action: false, result: false, applicable: false },
      feedback: "Strong technical answer.",
      improvementTip: "Good job.",
      strongerAnswerExample: "Example Strong Answer: ...",
      isAiGenerated: false,
      source: "fallback",
    },
  ];

  // Fast pace and several filler words detected in speech telemetry
  const speechMetrics = [
    {
      totalDurationSec: 30,
      speakingDurationSec: 25,
      pauseDurationSec: 5,
      pauseCount: 3,
      wordCount: 85,
      speakingRateWpm: 204, // Very fast
      fillerWordCount: 8,   // High filler count
      fillerWords: { um: 5, like: 3 },
      averageVolumeRms: 0.2,
      volumeConsistencyPct: 85,
      audioQuality: "optimal",
      isReliable: true,
    },
  ];

  const report = generateOverallInterviewReport({
    role: "Backend Developer",
    questions,
    evaluations,
    speechMetrics,
  });

  // Technical accuracy must remain high
  assert.equal(report.technicalScore, 92);
  assert.equal(report.breakdown.technical, 92);

  // Speech summary is recorded distinctly
  assert.equal(report.speechSummary.totalFillerWords, 8);
  assert.equal(report.speechSummary.averageWpm, 204);
});

// ==================== PHASE 4: PERSISTENCE & IDEMPOTENCY ====================

test("Scenario 9.1: Session report persistence is idempotent and prevents duplicate creations", () => {
  const storageMap = new Map();
  global.localStorage = {
    getItem: (key) => storageMap.get(key) || null,
    setItem: (key, val) => storageMap.set(key, String(val)),
    removeItem: (key) => storageMap.delete(key),
    clear: () => storageMap.clear(),
  };

  const sessionId = "session_test_idempotency_12345";
  const report = {
    schemaVersion: 3,
    sessionId,
    role: "Frontend Developer",
    date: new Date().toISOString(),
    overallScore: 88,
    technicalScore: 90,
    communicationScore: 86,
    questionsAnsweredCount: 5,
    questionsSkippedCount: 0,
    totalQuestionsCount: 5,
    strengths: ["Strong React 19 knowledge"],
    areasForImprovement: ["State management in micro-frontends"],
  };

  // Save report
  saveSessionResult(report);

  // Retrieve saved report
  const loaded = loadSavedSessionResult();
  assert.ok(loaded);
  assert.equal(loaded.sessionId, sessionId);
  assert.equal(loaded.overallScore, 88);

  // Save again with same ID (idempotent overwrite)
  appendSessionToHistory(report);
  appendSessionToHistory(report);

  const history = loadSessionHistory();
  const matching = history.filter((h) => h.sessionId === sessionId);
  assert.equal(matching.length, 1, "Session history must prevent duplicate entries for the same sessionId");
});
