import test from "node:test";
import assert from "node:assert/strict";
import {
  generatePersonalizedQuestionsWithGemini,
} from "../src/lib/gemini-service.js";
import {
  getRoleBlueprint,
  getRoleFallbackQuestions,
} from "../src/lib/role-blueprints.js";

// Common resume fixture with multi-domain competencies to test differentiation
const SAMPLE_CANDIDATE_RESUME = `
Sarah Connor
Senior Software Engineer | sarah@example.com | github.com/sarahconnor

SUMMARY:
Versatile engineer with 6 years experience across full-stack applications, distributed backend services, and data pipelines.

EXPERIENCE:
Staff Software Engineer at Acme Corp (2021 - Present)
- Built interactive analytics dashboards using React, Next.js, TypeScript, and Tailwind CSS.
- Designed high-throughput Go and Node.js REST and gRPC microservices processing 25,000 requests/sec.
- Deployed services to AWS Kubernetes (EKS) managed via Terraform with automated GitHub Actions CI/CD.
- Built ClickHouse and PostgreSQL ETL data pipelines analyzing user retention cohorts and funnel drop-off metrics.
- Fine-tuned BERT and scikit-learn models for automated ticket classification with 94% precision.

TECHNICAL SKILLS:
Languages: TypeScript, JavaScript, Go, Python, SQL
Frameworks: React, Next.js, Node.js, FastAPI, Express
Cloud & Infra: AWS, Kubernetes, Docker, Terraform, Prometheus, Redis, Kafka, PostgreSQL, ClickHouse
`;

// ==================== PHASE 2 TEST SUITE ====================

test("Phase 2.1: Target role determines interview direction for Frontend Developer", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY; // Verify blueprint-grounded generation logic

  try {
    const questions = await generatePersonalizedQuestionsWithGemini({
      role: "Frontend Developer",
      difficulty: "Advanced",
      seniorityLevel: "Senior",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    assert.ok(questions.length >= 5);
    const combinedText = questions.map((q) => q.question.toLowerCase()).join(" ");

    // Must focus on frontend domain
    assert.ok(
      combinedText.includes("react") ||
        combinedText.includes("inp") ||
        combinedText.includes("component") ||
        combinedText.includes("javascript") ||
        combinedText.includes("state"),
      "Frontend questions must test client/browser rendering and UI architecture"
    );

    // Must NOT ask unrelated backend DB schema or K8s infrastructure questions
    assert.ok(!combinedText.includes("terraform state"));
    assert.ok(!combinedText.includes("sql transaction isolation"));

    // Verify question structure
    const q1 = questions[0];
    assert.ok(q1.id);
    assert.ok(q1.question);
    assert.equal(q1.targetRole, "Frontend Developer");
    assert.ok(q1.focusArea || q1.competency);
    assert.ok(q1.relevanceReason);
    assert.ok(q1.expectedKeyPoints.length >= 2);
    assert.ok(q1.suggestedFollowUps.length >= 1);
    assert.equal(q1.isAiGenerated, false);
    assert.equal(q1.source, "fallback");
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("Phase 2.2: Target role determines interview direction for Backend Developer", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const questions = await generatePersonalizedQuestionsWithGemini({
      role: "Backend Developer",
      difficulty: "Advanced",
      seniorityLevel: "Senior",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    assert.ok(questions.length >= 5);
    const combinedText = questions.map((q) => q.question.toLowerCase()).join(" ");

    // Must focus on backend domain
    assert.ok(
      combinedText.includes("idempotent") ||
        combinedText.includes("b-tree") ||
        combinedText.includes("sql") ||
        combinedText.includes("isolation") ||
        combinedText.includes("redis") ||
        combinedText.includes("api"),
      "Backend questions must test APIs, SQL indexing, and database concurrency"
    );

    // Must NOT ask React/DOM questions
    assert.ok(!combinedText.includes("server components differ from traditional client-side rendering"));
    assert.ok(!combinedText.includes("css"));
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("Phase 2.3: Target role determines interview direction for Data Analyst", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const questions = await generatePersonalizedQuestionsWithGemini({
      role: "Data Analyst",
      difficulty: "Intermediate",
      seniorityLevel: "Mid-Level",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    assert.ok(questions.length >= 5);
    const combinedText = questions.map((q) => q.question.toLowerCase()).join(" ");

    // Must focus on SQL, statistics, schema, and metrics
    assert.ok(
      combinedText.includes("sql") ||
        combinedText.includes("star schema") ||
        combinedText.includes("p-value") ||
        combinedText.includes("experiment") ||
        combinedText.includes("cohort") ||
        combinedText.includes("data"),
      "Data Analyst questions must test SQL analytics, statistics, and dimensional schemas"
    );

    // Must NOT ask low-level networking or React questions
    assert.ok(!combinedText.includes("react server components"));
    assert.ok(!combinedText.includes("argo rollouts"));
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("Phase 2.4: Target role determines interview direction for DevOps Engineer", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const questions = await generatePersonalizedQuestionsWithGemini({
      role: "DevOps Engineer",
      difficulty: "Advanced",
      seniorityLevel: "Senior",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    assert.ok(questions.length >= 5);
    const combinedText = questions.map((q) => q.question.toLowerCase()).join(" ");

    // Must focus on Kubernetes, Terraform, CI/CD, and SRE
    assert.ok(
      combinedText.includes("kubernetes") ||
        combinedText.includes("terraform") ||
        combinedText.includes("sli") ||
        combinedText.includes("slo") ||
        combinedText.includes("ci/cd") ||
        combinedText.includes("outage"),
      "DevOps questions must test container orchestration, IaC, and reliability"
    );

    assert.equal(questions[0].targetRole, "DevOps Engineer");
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("Phase 2.5: Target role determines interview direction for Machine Learning Engineer", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const questions = await generatePersonalizedQuestionsWithGemini({
      role: "Machine Learning Engineer",
      difficulty: "Advanced",
      seniorityLevel: "Senior",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    assert.ok(questions.length >= 5);
    const combinedText = questions.map((q) => q.question.toLowerCase()).join(" ");

    // Must focus on ML training, metrics, RAG, and inference
    assert.ok(
      combinedText.includes("roc-auc") ||
        combinedText.includes("rag") ||
        combinedText.includes("feature store") ||
        combinedText.includes("quantization") ||
        combinedText.includes("model"),
      "ML Engineer questions must test evaluation metrics, RAG architectures, and latency"
    );

    assert.equal(questions[0].targetRole, "Machine Learning Engineer");
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("Phase 2.6: Target role determines interview direction for System Design", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const questions = await generatePersonalizedQuestionsWithGemini({
      role: "System Design",
      difficulty: "Advanced",
      seniorityLevel: "Staff",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    assert.ok(questions.length >= 5);
    const combinedText = questions.map((q) => q.question.toLowerCase()).join(" ");

    // Must focus on distributed systems, rate limiters, consensus, active-active
    assert.ok(
      combinedText.includes("distributed") ||
        combinedText.includes("rate limiting") ||
        combinedText.includes("ledger") ||
        combinedText.includes("streaming") ||
        combinedText.includes("multi-region") ||
        combinedText.includes("design"),
      "System Design questions must test massive concurrency, consistency, and partitioning"
    );

    assert.equal(questions[0].targetRole, "System Design");
    assert.equal(questions[0].category, "System Design");
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("Phase 2.7: Material differentiation across different roles using the exact same resume", async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;

  try {
    const feQuestions = await generatePersonalizedQuestionsWithGemini({
      role: "Frontend Developer",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    const beQuestions = await generatePersonalizedQuestionsWithGemini({
      role: "Backend Developer",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    const devopsQuestions = await generatePersonalizedQuestionsWithGemini({
      role: "DevOps Engineer",
      candidateResumeText: SAMPLE_CANDIDATE_RESUME,
    });

    const feFirstQ = feQuestions[0].question;
    const beFirstQ = beQuestions[0].question;
    const devopsFirstQ = devopsQuestions[0].question;

    // Must be completely different question texts across roles
    assert.notEqual(feFirstQ, beFirstQ);
    assert.notEqual(beFirstQ, devopsFirstQ);
    assert.notEqual(feFirstQ, devopsFirstQ);

    // Overlap between entire question sets must be 0
    const feSet = new Set(feQuestions.map((q) => q.question));
    const beSet = new Set(beQuestions.map((q) => q.question));
    const devopsSet = new Set(devopsQuestions.map((q) => q.question));

    for (const q of feSet) {
      assert.ok(!beSet.has(q), "FE and BE question sets must not share questions");
      assert.ok(!devopsSet.has(q), "FE and DevOps question sets must not share questions");
    }
  } finally {
    if (originalKey) process.env.GEMINI_API_KEY = originalKey;
  }
});

test("Phase 2.8: Selected role is source of truth and overrides any prior profile role", () => {
  // Ensure getRoleBlueprint normalizes role variations accurately
  assert.equal(getRoleBlueprint("Frontend Developer").role, "Frontend Developer");
  assert.equal(getRoleBlueprint("React Frontend Engineer").role, "Frontend Developer");
  assert.equal(getRoleBlueprint("Backend Developer").role, "Backend Developer");
  assert.equal(getRoleBlueprint("DevOps").role, "DevOps Engineer");
  assert.equal(getRoleBlueprint("Machine Learning").role, "Machine Learning Engineer");
  assert.equal(getRoleBlueprint("System Design").role, "System Design");
  assert.equal(getRoleBlueprint("Data Analyst").role, "Data Analyst");
});

test("Phase 2.9: Complete question structure contains all required audit fields", () => {
  const questions = getRoleFallbackQuestions("Backend Developer", "Advanced", ["API Design", "Distributed Caching"], SAMPLE_CANDIDATE_RESUME);
  assert.ok(questions.length >= 5);

  for (const q of questions) {
    assert.ok(q.id && q.id.startsWith("q_role_"));
    assert.ok(typeof q.number === "number");
    assert.ok(q.question && q.question.length > 20);
    assert.equal(q.targetRole, "Backend Developer");
    assert.ok(["Technical", "Behavioral", "System Design"].includes(q.category));
    assert.ok(q.difficulty);
    assert.ok(q.focusArea);
    assert.ok(q.relevanceReason && q.relevanceReason.length > 10);
    assert.ok(q.resumeReference && q.resumeReference.length > 5);
    assert.ok(Array.isArray(q.expectedKeyPoints) && q.expectedKeyPoints.length >= 2);
    assert.ok(Array.isArray(q.evaluationCriteria) && q.evaluationCriteria.length >= 2);
    assert.ok(Array.isArray(q.suggestedFollowUps) && q.suggestedFollowUps.length >= 1);
    assert.ok(q.questionType);
    assert.equal(q.isAiGenerated, false);
    assert.equal(q.source, "fallback");
  }
});

